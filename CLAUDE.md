# BookReady: school book & stationery concierge

Parents in Galle & suburbs (Sri Lanka) upload their child's book list. The business prices it, buys everything, covers and labels the books, and delivers. Live at https://raj56b.github.io/RH-StationaryBuild/ (repo Raj56b/RH-StationaryBuild, public). The owner is the only admin and tests on the live site with screenshots.

## Stack
- React 18 + TypeScript + Vite 8 + Tailwind v4 (`@tailwindcss/vite`, tokens in `src/index.css` `@theme`) + lucide-react + react-router-dom 7 with **HashRouter** (`#/route`, needed for GitHub Pages).
- Supabase: auth (Google + email/password, PKCE flow), Postgres with strict RLS, private storage bucket `order-uploads`, Edge Function `notify`.
- Deploy: push to `main` runs `.github/workflows/deploy.yml` and publishes to Pages in about a minute. `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY` are GitHub repo secrets; `.env` is gitignored. Without env vars the UI runs in "preview mode".

## Where things are
- `src/config/siteConfig.ts`: business name, WhatsApp number, support email, bank details, prices, cover designs, item/brand suggestions. Change business facts here.
- `src/pages/`: Landing, Login, Track (public tracker), Orders / OrderDetail (customer), Profile, `order/` (OrderWizard + Step* files), `admin/` (AdminDashboard, AdminOrderDetail, PrintLabels).
- `src/components/`: `ui.tsx` (Button, Input, Panel, Alert, Badge…), `DeliveryProof.tsx` (customer confirm card, admin delivery panel), `StatusTimeline.tsx`, `OrderReference.tsx` (ChildPanel, DeliveryPanel).
- `src/lib/`: `supabase.ts` (client; normalizes a URL pasted with /rest/v1), `orders.ts`, `files.ts` (upload, downscale, signed URLs), `status.ts`, `whatsapp.ts` (wa.me links and message text), `types.ts`.
- `supabase/schema.sql`: the whole database. **Idempotent**: re-run it whole in the SQL Editor after any change (the dashboard warns about "RLS"; choose **Run without RLS**, because the script enables RLS itself).
- `supabase/functions/notify/index.ts`: emails (Gmail SMTP via nodemailer) and admin alerts (Telegram; CallMeBot WhatsApp optional). The owner deploys it by pasting into Dashboard → Edge Functions → notify → Code. JWT verification is off; it checks the `x-webhook-secret` header.
- `SETUP_AND_DEPLOY.md`: the owner-facing setup and day-to-day guide. Keep it in step with behaviour changes.

## Order flow and rules
Statuses: order_received → quote_sent → order_confirmed → purchasing → covering → packed → out_for_delivery → delivered (or cancelled).
- Customers can only **read and insert** orders. Every customer change goes through SECURITY DEFINER RPCs: `customer_respond_quote`, `customer_attach_payment_slip`, `customer_confirm_delivery`, `customer_delivery_code`. `orders_before_write` forces safe values on customer inserts and refuses `quote_sent` without prices.
- **Delivery proof comes from the customer only.** They sign on their own phone, or read a 4-digit code (table `order_delivery_codes`, no direct access for anyone) that the admin enters through `admin_confirm_delivery_code` (locks after 5 wrong tries). A trigger guard refuses any other write to `delivery_signature` / `delivery_confirmed_*`, admins included; the confirm RPCs lift it with `set_config('app.confirming_delivery','on',true)`. A delivered order without confirmation shows "Marked delivered by BookReady".
- Notifications: trigger `orders_notify` → `pg_net` → the notify function, with the URL and secret read from Supabase Vault (`notify_url`, `notify_secret`). It never blocks a write. Delivery codes are never sent out (copies of every email land in the owner's Gmail Sent folder).

## Design
Navy ink `#1c2554` (ink-800) primary, indigo brand for interactive, kraft brown for cover paper, slate paper background `#edeff3`. Fonts: Bricolage Grotesque (display), Atkinson Hyperlegible (body). Mobile-first: most parents use phones.

## Working here
- **Node:** no system Node on this machine. Earlier sessions used a portable Node in the session scratchpad (`node-v26.15.0-win-x64`, added to PATH). If the scratchpad is empty, download portable Node again, or ask the owner to install Node LTS.
- **`NODE_ENV=production` is set on this machine**, so npm skips dev dependencies: use `npm ci --include=dev`, and `--include=dev` on any `npm i`, or Vite and TypeScript disappear.
- Check before pushing: `npm run build` (tsc + vite). Database: `npm i --no-save --include=dev @electric-sql/pglite@0.3 && node supabase/tests/delivery-rules.test.mjs` (32 checks).
- Visual checks: `npm run build && npx vite preview --port 4173`, then `node tools/shot.mjs "http://localhost:4173/#/" home 390,1280 <dir outside repo>`. For pages that need data, add a temporary entry HTML + tsx that mocks `supabase.from` / `rpc`, screenshot it, then delete both files. Stop any server you start.
- Commits go straight to `main` (the owner has authorized this): `git -c user.name="Raj56b" -c user.email="164117861+Raj56b@users.noreply.github.com" commit`.
- When patching files with JS string `replace`, a `$$` in the replacement becomes `$` (this once broke the SQL). Use the Edit tool or split/join.
- React effects must use block bodies (`useEffect(() => { … }, [])`): an arrow that returns a Promise (e.g. `window.scrollTo` in new Chrome) crashes on unmount.
- After any change to schema.sql or the notify function, tell the owner to re-run schema.sql and/or re-paste the function. Pushing doesn't deploy those.

## Open items
- Emails come from a personal Gmail and sometimes land in Spam. The lasting fix is the owner's own domain plus Resend or Brevo (not bought yet).
- Next: a visual redesign for mobile and desktop. Design and animation skills are installed in `~/.claude/skills` (design-taste-frontend, gsap-*, micro-interaction, accessible-animation, …). Keep the brand colours and logo unless the owner says otherwise, and respect reduced motion.
