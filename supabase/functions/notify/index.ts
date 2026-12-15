// Supabase Edge Function: "notify"
// Called by the orders_notify trigger in schema.sql (pg_net) on every insert and update of public.orders.
// Emails the customer about their order, and alerts the business by email plus Telegram and/or WhatsApp (CallMeBot).
// Setup steps: SETUP_AND_DEPLOY.md, section "Email and WhatsApp notifications".

import nodemailer from 'npm:nodemailer@6.9.16';

const env = (key: string, fallback = '') => Deno.env.get(key)?.trim() || fallback;

const SITE_URL = env('SITE_URL', 'https://raj56b.github.io/RH-StationaryBuild/').replace(/\/?$/, '/');
const BUSINESS = env('BUSINESS_NAME', 'BookReady');
const CURRENCY = env('CURRENCY', 'LKR');
const GMAIL_USER = env('GMAIL_USER');
const GMAIL_APP_PASSWORD = env('GMAIL_APP_PASSWORD').replace(/\s+/g, '');
const ADMIN_EMAIL = env('ADMIN_EMAIL', GMAIL_USER);
const CALLMEBOT_PHONE = env('CALLMEBOT_PHONE');
const CALLMEBOT_APIKEY = env('CALLMEBOT_APIKEY');
const TELEGRAM_BOT_TOKEN = env('TELEGRAM_BOT_TOKEN');
const TELEGRAM_CHAT_ID = env('TELEGRAM_CHAT_ID');
const WEBHOOK_SECRET = env('WEBHOOK_SECRET');

type Row = Record<string, any>;

const mailer =
  GMAIL_USER && GMAIL_APP_PASSWORD
    ? nodemailer.createTransport({ host: 'smtp.gmail.com', port: 465, secure: true, auth: { user: GMAIL_USER, pass: GMAIL_APP_PASSWORD } })
    : null;

const esc = (s: unknown) =>
  String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

/** HTML fragment to plain text for chat messages. */
const plain = (html: string) =>
  html
    .replace(/<[^>]+>/g, '')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&');

const money = (n: unknown) =>
  n === null || n === undefined ? '-' : `${CURRENCY} ${Number(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

const customerLink = (o: Row) => `${SITE_URL}#/orders/${o.id}`;
const adminLink = (o: Row) => `${SITE_URL}#/admin/orders/${o.id}`;
const firstName = (o: Row) => String(o.delivery_details?.full_name ?? '').split(' ')[0] || 'there';

const CUSTOMER_FOOTER = `You're getting this because you placed an order with ${esc(BUSINESS)}. Reply to this email if you have a question.`;
const ADMIN_FOOTER = `Order alert from your ${esc(BUSINESS)} site.`;

function layout(heading: string, body: string, button?: { href: string; label: string }, footer = CUSTOMER_FOOTER) {
  return `<!doctype html><html><body style="margin:0;background:#edeff3;font-family:Arial,Helvetica,sans-serif;color:#1c2554">
  <div style="max-width:560px;margin:0 auto;padding:24px 16px">
    <p style="font-weight:bold;font-size:18px;margin:0 0 16px">${esc(BUSINESS)}</p>
    <div style="background:#fff;border-radius:14px;padding:24px">
      <h1 style="font-size:22px;margin:0 0 12px">${heading}</h1>
      <div style="font-size:15px;line-height:1.55;color:#33407a">${body}</div>
      ${
        button
          ? `<p style="margin:22px 0 4px"><a href="${esc(button.href)}" style="display:inline-block;background:#1c2554;color:#fff;text-decoration:none;font-weight:bold;padding:12px 20px;border-radius:10px">${esc(button.label)}</a></p>`
          : ''
      }
    </div>
    <p style="font-size:12px;color:#6470a8;margin:16px 4px">${footer}</p>
  </div></body></html>`;
}

/** Plain-text copy of an email. Mail with no text part is more likely to be marked as spam. */
function emailText(heading: string, body: string, button?: { href: string; label: string }, footer = CUSTOMER_FOOTER) {
  const lines = (html: string) =>
    plain(
      html
        .replace(/\s+/g, ' ')
        .replace(/<\/td>\s*<td[^>]*>/gi, ': ')
        .replace(/<\/tr>/gi, '\n')
        .replace(/<\/(p|h1|div|table)>|<br\s*\/?>/gi, '\n\n'),
    )
      .split('\n')
      .map((l) => l.trim())
      .join('\n')
      .replace(/\n{3,}/g, '\n\n')
      .trim();
  return [BUSINESS, lines(heading), lines(body), button ? `${button.label}: ${button.href}` : '', lines(footer)]
    .filter(Boolean)
    .join('\n\n');
}

function quoteTable(o: Row) {
  const row = (label: string, value: string, bold = false) =>
    `<tr><td style="padding:6px 0;${bold ? 'font-weight:bold;color:#1c2554;border-top:1px solid #d9dcea' : ''}">${label}</td><td style="padding:6px 0;text-align:right;${bold ? 'font-weight:bold;color:#1c2554;border-top:1px solid #d9dcea' : ''}">${value}</td></tr>`;
  return `<table style="width:100%;border-collapse:collapse;margin:12px 0;font-size:15px">
    ${row('Books &amp; stationery', money(o.quote_items_cost))}
    ${row('Covering &amp; labelling', money(o.quote_covering_cost))}
    ${row('Delivery', money(o.quote_delivery_cost))}
    ${row('Total', money(o.quote_total), true)}
  </table>${o.quote_notes ? `<p><strong>Note:</strong> ${esc(o.quote_notes)}</p>` : ''}`;
}

async function emailCustomer(o: Row, subject: string, heading: string, body: string, buttonLabel = 'Open my order') {
  const to = o.delivery_details?.email;
  if (!mailer || !to) return 'skipped customer email';
  await mailer.sendMail({
    from: `"${BUSINESS}" <${GMAIL_USER}>`,
    replyTo: GMAIL_USER,
    to,
    subject,
    html: layout(heading, body, { href: customerLink(o), label: buttonLabel }),
    text: emailText(heading, body, { href: customerLink(o), label: buttonLabel }),
  });
  return `emailed ${to}`;
}

async function alertAdmin(o: Row, title: string, detail: string) {
  const d = o.delivery_details ?? {};
  const who = `${d.full_name ?? 'Customer'} (${d.phone_primary ?? 'no phone'})`;
  const jobs: Promise<string>[] = [];
  if (mailer && ADMIN_EMAIL) {
    jobs.push(
      mailer
        .sendMail({
          from: `"${BUSINESS} orders" <${GMAIL_USER}>`,
          to: ADMIN_EMAIL,
          subject: `${title}: ${o.order_code}`,
          html: layout(esc(`${title}: ${o.order_code}`), `<p>${esc(who)}</p><p>${detail}</p>`, { href: adminLink(o), label: 'Open in admin' }, ADMIN_FOOTER),
          text: emailText(`${title}: ${o.order_code}`, `<p>${esc(who)}</p><p>${detail}</p>`, { href: adminLink(o), label: 'Open in admin' }, ADMIN_FOOTER),
        })
        .then(() => 'emailed admin'),
    );
  }
  const text = `${title}: ${o.order_code}\n${who}\n${plain(detail)}\n${adminLink(o)}`;
  if (TELEGRAM_BOT_TOKEN && TELEGRAM_CHAT_ID) {
    jobs.push(
      fetch(`https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ chat_id: TELEGRAM_CHAT_ID, text, link_preview_options: { is_disabled: true } }),
      }).then(async (r) => {
        if (!r.ok) throw new Error(`Telegram ${r.status}: ${(await r.text()).slice(0, 200)}`);
        return 'Telegram to admin';
      }),
    );
  }
  if (CALLMEBOT_PHONE && CALLMEBOT_APIKEY) {
    const url = `https://api.callmebot.com/whatsapp.php?phone=${encodeURIComponent(CALLMEBOT_PHONE)}&apikey=${encodeURIComponent(CALLMEBOT_APIKEY)}&text=${encodeURIComponent(text)}`;
    jobs.push(
      fetch(url).then(async (r) => {
        if (!r.ok) throw new Error(`CallMeBot ${r.status}: ${(await r.text()).slice(0, 200)}`);
        return 'WhatsApp to admin';
      }),
    );
  }
  return Promise.all(jobs).then((r) => r.join(', ') || 'no admin channel set');
}

/** Works out which messages one row change should send. */
function messagesFor(type: string, o: Row, old: Row | null): Promise<string>[] {
  const jobs: Promise<string>[] = [];
  const statusChanged = type === 'INSERT' || old?.status !== o.status;

  if (type === 'INSERT') {
    jobs.push(
      emailCustomer(
        o,
        `We've got your order ${o.order_code}`,
        `Thanks, ${esc(firstName(o))}! We have your book list.`,
        `<p>Your order code is <strong>${esc(o.order_code)}</strong>. We'll check every item and send you the exact quote. Nothing to pay yet.</p>`,
      ),
    );
    jobs.push(alertAdmin(o, 'New order', `Payment: ${o.payment_method === 'bank_transfer' ? 'bank transfer' : 'cash on delivery'}. Needed by ${o.needed_by_date ?? 'not set'}.`));
    return jobs;
  }

  const quoteRevised = o.status === 'quote_sent' && old?.status === 'quote_sent' && old?.quote_total !== o.quote_total;
  if ((statusChanged && o.status === 'quote_sent') || quoteRevised) {
    jobs.push(
      emailCustomer(
        o,
        `${quoteRevised ? 'Updated quote' : 'Your quote'} for ${o.order_code}: ${money(o.quote_total)}`,
        `${esc(firstName(o))}, your quote is ready`,
        `<p>Here's the price for order <strong>${esc(o.order_code)}</strong>:</p>${quoteTable(o)}<p>Open your order and tap <strong>Approve quote</strong> so we can start buying and covering. If anything needs changing, tap <strong>Request changes</strong>.</p>`,
        'Review and approve',
      ),
    );
  }

  if (statusChanged && old?.status === 'quote_sent' && o.status === 'order_confirmed') {
    jobs.push(alertAdmin(o, 'Quote approved', `Total ${money(o.quote_total)}. You can start purchasing.`));
  }
  if (statusChanged && old?.status === 'quote_sent' && o.status === 'order_received' && o.change_request) {
    jobs.push(alertAdmin(o, 'Changes requested', `"${esc(o.change_request)}"`));
  }
  if (o.payment_slip_url && o.payment_slip_url !== old?.payment_slip_url) {
    jobs.push(alertAdmin(o, 'Payment slip uploaded', `Check the slip for ${money(o.quote_total)} and mark the order as paid.`));
  }

  if (statusChanged && o.status === 'out_for_delivery') {
    jobs.push(
      emailCustomer(o, `${o.order_code} is out for delivery`, 'Your books are on the way', `<p>Order <strong>${esc(o.order_code)}</strong> is out for delivery. Please keep your phone close so our rider can reach you.</p><p>When the books are in your hands, open your order and tap <strong>Confirm I received my order</strong>. It takes a few seconds and is your receipt.</p>`),
    );
  }
  if (statusChanged && o.status === 'delivered') {
    const confirmedNote = o.delivery_confirmed_at
      ? `<p>Received by ${esc(o.received_by ?? 'you')}, confirmed ${o.delivery_confirmed_via === 'code' ? 'with your delivery code' : 'with your signature'}. You can see the record on your order page.</p>`
      : '';
    jobs.push(
      emailCustomer(
        o,
        `${o.order_code} has been delivered`,
        'Delivered. Have a great school year!',
        `<p>Order <strong>${esc(o.order_code)}</strong> has been delivered. Thank you for choosing ${esc(BUSINESS)}.</p>${confirmedNote}`,
      ),
    );
  }
  if (o.delivery_confirmed_at && !old?.delivery_confirmed_at) {
    jobs.push(
      alertAdmin(
        o,
        'Delivery confirmed',
        `Received by ${esc(o.received_by ?? 'the customer')}, ${o.delivery_confirmed_via === 'code' ? 'confirmed with their delivery code' : 'signed on their own phone'}.`,
      ),
    );
  }
  if (statusChanged && o.status === 'cancelled') {
    jobs.push(
      emailCustomer(o, `${o.order_code} has been cancelled`, 'Your order was cancelled', `<p>Order <strong>${esc(o.order_code)}</strong> has been cancelled. Reply to this email if you have any questions.</p>`),
    );
  }
  return jobs;
}

Deno.serve(async (req) => {
  if (!WEBHOOK_SECRET || req.headers.get('x-webhook-secret') !== WEBHOOK_SECRET) {
    return new Response('Forbidden', { status: 403 });
  }

  let payload: { type?: string; table?: string; record?: Row; old_record?: Row | null };
  try {
    payload = await req.json();
  } catch {
    return new Response('Bad JSON', { status: 400 });
  }
  if (payload.table !== 'orders' || !payload.record || !payload.type) return Response.json({ skipped: true });

  const results = await Promise.allSettled(messagesFor(payload.type, payload.record, payload.old_record ?? null));
  const report = results.map((r) => (r.status === 'fulfilled' ? r.value : `FAILED: ${r.reason instanceof Error ? r.reason.message : r.reason}`));
  console.log(payload.record.order_code, payload.type, report);
  return Response.json({ order: payload.record.order_code, report });
});
