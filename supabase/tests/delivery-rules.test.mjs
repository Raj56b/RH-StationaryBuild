// Delivery-confirmation and RLS rules test for supabase/schema.sql. Run from the repo root:
//   npm i --no-save --include=dev @electric-sql/pglite@0.3 && node supabase/tests/delivery-rules.test.mjs
//   (--include=dev matters: this machine has NODE_ENV=production, and without it npm removes Vite and TypeScript.)
// Runs the real schema.sql in PGlite (Postgres in-process) with stand-ins for Supabase's auth, storage, vault and pg_net.
import { PGlite } from '@electric-sql/pglite';
import fs from 'node:fs';

const schemaPath = process.argv[2] ?? 'supabase/schema.sql';
const db = new PGlite();

const stubs = `
create role anon nologin; create role authenticated nologin;
create schema auth; create schema storage; create schema vault; create schema net;
grant usage on schema auth, storage, net to authenticated, anon;
create table auth.users (id uuid primary key, email text, raw_user_meta_data jsonb default '{}');
create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
create table storage.buckets (id text primary key, name text, public boolean, file_size_limit bigint, allowed_mime_types text[]);
create table storage.objects (id uuid primary key default gen_random_uuid(), bucket_id text, name text);
alter table storage.objects enable row level security;
grant select, insert, delete on storage.objects to authenticated;
create function storage.foldername(name text) returns text[] language sql immutable as $$ select (string_to_array(name, '/'))[1:array_length(string_to_array(name, '/'), 1) - 1] $$;
create table vault.decrypted_secrets (name text, decrypted_secret text);
create table net.calls (url text, body jsonb, at timestamptz default now());
create function net.http_post(url text, body jsonb, headers jsonb, timeout_milliseconds int) returns bigint language sql as $$ insert into net.calls (url, body) values (url, body); select 1::bigint $$;
`;

let schema = fs.readFileSync(schemaPath, 'utf8')
  .replace(/create extension if not exists pgcrypto;/, '')
  .replace(/create extension if not exists pg_net;/, '');

let pass = 0, fail = 0;
const ok = (cond, label) => { cond ? pass++ : fail++; console.log(`${cond ? 'PASS' : 'FAIL'}  ${label}`); };

async function as(uid, fn) {
  await db.exec(`set role authenticated; select set_config('request.jwt.claim.sub', '${uid}', false);`);
  try { return await fn(); } finally { await db.exec(`reset role; select set_config('request.jwt.claim.sub', '', false);`); }
}
async function expectError(label, fn, match) {
  try { await fn(); ok(false, `${label} (no error)`); }
  catch (e) { ok(!match || new RegExp(match, 'i').test(e.message), `${label} -> "${e.message}"`); }
}
const one = async (sql, params) => (await db.query(sql, params)).rows[0];

await db.exec(stubs);
await db.exec(schema);
ok(true, 'schema.sql runs');
await db.exec(schema);
ok(true, 'schema.sql runs a second time (idempotent)');

const C = '11111111-1111-4111-8111-111111111111';
const A = '22222222-2222-4222-8222-222222222222';
const X = '33333333-3333-4333-8333-333333333333';
await db.exec(`insert into auth.users (id, email) values ('${C}', 'c@x.lk'), ('${A}', 'a@x.lk'), ('${X}', 'x@x.lk');
  update public.profiles set role = 'admin' where id = '${A}';
  insert into vault.decrypted_secrets values ('notify_url', 'https://example/notify'), ('notify_secret', 's');`);

const newOrder = () => as(C, () => one(`insert into public.orders (user_id, delivery_details) values ($1, '{"full_name":"Nimali Perera","phone_primary":"0771234567"}') returning id`, [C]));
const o1 = (await newOrder()).id;
await as(A, () => db.query(`update public.orders set status = 'out_for_delivery' where id = $1`, [o1]));

await expectError('admin cannot write delivery_confirmed_via', () => as(A, () => db.query(`update public.orders set delivery_confirmed_via = 'code' where id = $1`, [o1])), 'only the customer');
await expectError('admin cannot set delivery_signature', () => as(A, () => db.query(`update public.orders set delivery_signature = 'x' where id = $1`, [o1])), 'only the customer');
const r0 = await as(A, () => one(`insert into public.orders (user_id, delivery_confirmed_via, delivery_confirmed_at) values ($1, 'code', now()) returning delivery_confirmed_via, delivery_confirmed_at`, [A]));
ok(r0.delivery_confirmed_via === null && r0.delivery_confirmed_at === null, 'insert cannot pre-set confirmation fields');

await expectError('admin code check before customer opened code', () => as(A, () => db.query(`select public.admin_confirm_delivery_code($1, '0000')`, [o1])), 'not opened');
const code = (await as(C, () => one(`select public.customer_delivery_code($1) as c`, [o1]))).c;
ok(/^\d{4}$/.test(code), `customer gets a 4-digit code (${code})`);
const again = (await as(C, () => one(`select public.customer_delivery_code($1) as c`, [o1]))).c;
ok(code === again, 'same code on a second look');
const other = (await as(X, () => one(`select public.customer_delivery_code($1) as c`, [o1]))).c;
ok(other === null, "another customer gets nothing for someone else's order");
await expectError('customer cannot read the codes table', () => as(C, () => db.query(`select * from public.order_delivery_codes`)), 'permission denied');
await expectError('admin cannot read the codes table', () => as(A, () => db.query(`select * from public.order_delivery_codes`)), 'permission denied');
await expectError('customer cannot use the admin code check', () => as(C, () => db.query(`select public.admin_confirm_delivery_code($1, $2)`, [o1, code])), 'only admins');

const wrong = code === '0000' ? '1111' : '0000';
const w1 = (await as(A, () => one(`select public.admin_confirm_delivery_code($1, $2) as r`, [o1, wrong]))).r;
ok(w1.ok === false && w1.attempts_left === 4, `wrong code: ${JSON.stringify(w1)}`);
const good = (await as(A, () => one(`select public.admin_confirm_delivery_code($1, $2, 'Mr Perera') as r`, [o1, ` ${code.slice(0, 2)} ${code.slice(2)} `]))).r;
ok(good.ok === true, `right code (with spaces) confirms: ${JSON.stringify(good)}`);
const s1 = await one(`select status, delivery_confirmed_via, received_by, delivery_confirmed_at is not null as at from public.orders where id = $1`, [o1]);
ok(s1.status === 'delivered' && s1.delivery_confirmed_via === 'code' && s1.received_by === 'Mr Perera' && s1.at, `order 1 delivered by code: ${JSON.stringify(s1)}`);
await expectError('admin cannot change received_by after confirmation', () => as(A, () => db.query(`update public.orders set received_by = 'someone else' where id = $1`, [o1])), 'only the customer');
const h1 = await one(`select note from public.order_status_history where order_id = $1 and status = 'delivered'`, [o1]);
ok(/delivery code/.test(h1?.note ?? ''), `history note: ${h1?.note}`);

// Signature path
const o2 = (await newOrder()).id;
await expectError('customer cannot confirm before out for delivery', () => as(C, () => db.query(`select public.customer_confirm_delivery($1, $2)`, [o2, `${C}/${o2}/delivery/sig.png`])), 'out for delivery');
await as(A, () => db.query(`update public.orders set status = 'out_for_delivery' where id = $1`, [o2]));
await expectError('signature path in another folder is refused', () => as(C, () => db.query(`select public.customer_confirm_delivery($1, $2)`, [o2, `${A}/${o2}/delivery/sig.png`])), 'invalid signature');
await expectError('signature path for another order is refused', () => as(C, () => db.query(`select public.customer_confirm_delivery($1, $2)`, [o2, `${C}/${o1}/delivery/sig.png`])), 'invalid signature');
await expectError("someone else can't confirm this order", () => as(X, () => db.query(`select public.customer_confirm_delivery($1, $2)`, [o2, `${X}/${o2}/delivery/sig.png`])), 'not found');
const sig = `${C}/${o2}/delivery/123-ab-customer-signature.png`;
await as(C, () => db.query(`insert into storage.objects (bucket_id, name) values ('order-uploads', $1)`, [sig]));
await as(C, () => db.query(`select public.customer_confirm_delivery($1, $2, '  ')`, [o2, sig]));
const s2 = await one(`select status, delivery_confirmed_via, received_by, delivery_signature from public.orders where id = $1`, [o2]);
ok(s2.status === 'delivered' && s2.delivery_confirmed_via === 'signature' && s2.received_by === 'Nimali Perera' && s2.delivery_signature === sig, `order 2 delivered by signature, blank name falls back: ${JSON.stringify(s2)}`);
await expectError('customer cannot confirm twice', () => as(C, () => db.query(`select public.customer_confirm_delivery($1, $2)`, [o2, sig])), 'out for delivery');
const del = await as(A, () => db.query(`delete from storage.objects where name = $1`, [sig]));
ok(del.affectedRows === 0, 'admin cannot delete the customer signature file');
await as(A, () => db.query(`insert into storage.objects (bucket_id, name) values ('order-uploads', $1)`, [`${C}/${o2}/delivery/photo.jpg`]));
const del2 = await as(A, () => db.query(`delete from storage.objects where name = $1`, [`${C}/${o2}/delivery/photo.jpg`]));
ok(del2.affectedRows === 1, 'admin can still delete their own delivery photos');
await as(A, () => db.query(`update public.orders set delivery_proof = '[{"path":"p"}]' where id = $1`, [o2]));
ok(true, 'admin can still update delivery photos after confirmation');

// Lockout
const o3 = (await newOrder()).id;
await as(A, () => db.query(`update public.orders set status = 'out_for_delivery' where id = $1`, [o3]));
const c3 = (await as(C, () => one(`select public.customer_delivery_code($1) as c`, [o3]))).c;
const bad3 = c3 === '9999' ? '8888' : '9999';
let last;
for (let i = 0; i < 5; i++) last = (await as(A, () => one(`select public.admin_confirm_delivery_code($1, $2) as r`, [o3, bad3]))).r;
ok(last.attempts_left === 0, `after 5 wrong codes: ${JSON.stringify(last)}`);
const locked = (await as(A, () => one(`select public.admin_confirm_delivery_code($1, $2) as r`, [o3, c3]))).r;
ok(locked.ok === false && locked.attempts_left === 0, 'locked: even the right code is refused');
await as(C, () => db.query(`select public.customer_confirm_delivery($1, $2)`, [o3, `${C}/${o3}/delivery/s.png`]));
ok((await one(`select status from public.orders where id = $1`, [o3])).status === 'delivered', 'customer can still sign after a lockout');

// Admin manual fallback still works
const o4 = (await newOrder()).id;
await as(A, () => db.query(`update public.orders set status = 'delivered', received_by = 'Neighbour' where id = $1`, [o4]));
const s4 = await one(`select status, delivery_confirmed_via, received_by from public.orders where id = $1`, [o4]);
ok(s4.status === 'delivered' && s4.delivery_confirmed_via === null && s4.received_by === 'Neighbour', 'admin can mark delivered without confirmation (shown as unconfirmed)');

// Notify trigger payload
const calls = (await db.query(`select body from net.calls`)).rows;
const confirmCall = calls.find((c) => c.body.record?.id === o2 && c.body.record?.status === 'delivered');
ok(confirmCall && confirmCall.body.record.delivery_confirmed_via === 'signature' && confirmCall.body.old_record.status === 'out_for_delivery', 'notify trigger sends the confirmation with old and new rows');
ok(!JSON.stringify(calls).includes(`"code":"${code}"`) && !calls.some((c) => c.body.table === 'order_delivery_codes'), 'delivery codes never go to the notify function');

// Name cards: the customer's choice is stored with the order, only an admin can change it later
const o5 = (await newOrder()).id;
const cards = JSON.stringify([{ name: 'Sinhala', qty: 2 }, { name: 'Mathematics', qty: 1 }]);
const child = await as(C, () => one(`insert into public.order_children (order_id, child_name, name_card, label_subjects) values ($1, 'Sanduni', 'friends', $2) returning id, name_card, label_subjects`, [o5, cards]));
ok(child.name_card === 'friends' && child.label_subjects[0].qty === 2, 'customer order keeps the name card design and subjects');
const bare = await as(C, () => one(`insert into public.order_children (order_id, child_name) values ($1, 'Kavindu') returning name_card, label_subjects`, [o5]));
ok(bare.name_card === 'plain' && bare.label_subjects.length === 0, 'without a choice the card is plain with no subjects');
await as(C, () => db.query(`update public.order_children set name_card = 'sea' where id = $1`, [child.id]));
ok((await one(`select name_card from public.order_children where id = $1`, [child.id])).name_card === 'friends', 'customer cannot change the name card after ordering');
await as(A, () => db.query(`update public.order_children set name_card = 'space', label_subjects = '[{"name":"English","qty":3}]' where id = $1`, [child.id]));
const saved = await one(`select name_card, label_subjects from public.order_children where id = $1`, [child.id]);
ok(saved.name_card === 'space' && saved.label_subjects[0].qty === 3, 'admin can save the design and subjects');
await expectError('subjects must be a list', () => as(A, () => db.query(`update public.order_children set label_subjects = '{"a":1}' where id = $1`, [child.id])), 'check');

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
