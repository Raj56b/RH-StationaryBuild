# BookReady: school book & stationery concierge

Parents in Galle & suburbs (Sri Lanka) upload their child's book list. The business prices it, buys everything, covers and labels the books, and delivers. Live at https://raj56b.github.io/RH-StationaryBuild/ (repo Raj56b/RH-StationaryBuild, public). The owner is the only admin and tests on the live site with screenshots.

## Stack
- React 18 + TypeScript + Vite 8 + Tailwind v4 (`@tailwindcss/vite`, tokens in `src/index.css` `@theme`) + lucide-react + react-router-dom 7 with **HashRouter** (`#/route`, needed for GitHub Pages).
- Supabase: auth (Google, Microsoft (provider `azure`, scope `email`) and email/password, PKCE flow; `src/components/SocialSignIn.tsx` shows a provider button only when `/auth/v1/settings` reports it on), Postgres with strict RLS, private storage bucket `order-uploads`, Edge Function `notify`.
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
Dark theme (owner's choice, merged to main 2026-12-16): page `night-950` `#05060d` with ambient glows, cards `.card` (night-850 glass, 1px white/7 edge), `.card-glow` corner light, `.card-spot` pointer spotlight, `.card-edge` gradient border. Text on dark: white headings, `ink-100`/`ink-200` body, `ink-300` muted. The light ink steps (ink-500…950) stay navy, for things printed on white (cover previews, labels, signature pad). Accents: indigo brand, kraft brown (cover paper, curtain), glow violet/pink/teal for `.text-grad` / `.text-grad-warm`. Font: Poppins (headings medium/semibold, labels medium). Mobile-first: most parents use phones.
- Buttons: every `buttonClass` gets `.btn-fx` (light sweep on hover, press scale). `primary` = `.btn-glow` (drifting violet/teal light, pointer highlight, light running round the border on hover; add `.btn-live` to keep the border light running). `secondary` = `.btn-quiet`.
- Motion (`src/components/Motion.tsx`, `src/lib/curtain.ts`): boot loader markup + CSS in `index.html` (logo draws itself, then the sheet lifts); route changes play the kraft/navy SVG curtain via `useCurtainLocation` + `<Routes location={shown}>` in App; `<Reveal>` for scroll-in; `.wipe-x`/`.wipe-y` for SVG draw-on (CSS transitions: stroke-dash and fill-forwards animations did not repaint in Chrome). Reduced motion: no curtain, no drift, content shown at once.
- Home page background (`src/components/SilkBackground.tsx`, mounted in Layout on `/` only): a WebGL fragment shader aurora (owner's choice: "flows down while scrolling"). Scroll turns the main curtain from a rising swoosh to falling vertical curtains to a diagonal sweep, and the light pours along it; hot spot, anamorphic streak, vignette, plus CSS film grain (`.silk-grain`). Rendered at ~0.6x resolution; phones get less gain. No WebGL: nothing drawn. The Layout root is `isolate` so the `z-index:-1` canvas sits above the body background. `.hero-scrim` and a text shadow on home-page text outside cards keep copy readable over the light. Reduced motion: one still frame. Headless screenshots need Chrome flags `--enable-unsafe-swiftshader --use-angle=swiftshader`.
- Neon beam (`src/components/NeonBeam.tsx`, `.neon*` CSS; owner's choice): on every page, mounted once in Layout at the top of `<main>` (`relative`), the tube flush against the header's bottom edge. It switches on once when the site loads (draws out from the centre, flickers, light floods down in a violet-pink arch), waiting for the boot loader to be removed, then stays lit across route changes; no loop. On short pages (Track) the arch is capped at the height of `<main>` and masked out over its last 8rem, so it never ends in a hard edge. Reduced motion: lit at once.
- Forms: fields 24px apart (`space-y-6`, grids `gap-x-5 gap-y-6`); `.form-sections` puts a hairline and a wide gap between sections (wrap a `<fieldset>` in a div first, or the line runs through its legend). Header links show from `lg` (1024px) up, the menu below that.
- Order wizard: grey `.wizard-panel` (owner's choice) re-maps `night-850`/`night-900` to translucent layers inside it, so cards rise and fields sink on the grey. Steps change behind a sideways page-turn sheet (`StepSheet`, with a chapter title for the next step) and the stepper is `StepRoute` (wavy route, book rides to the current step). `step` drives logic; `shownStep` is what's on screen.
- Custom CSS classes live in `@layer components` so Tailwind utilities still win (unlayered `.btn-fx { position: relative }` once beat `fixed`).

## Working here
- **Node:** Node 26 LTS is installed at `C:\Program Files\nodejs` (on the system PATH). If a shell can't find `node`, it predates the install: prepend that folder to PATH (in bash: `export PATH="/c/Program Files/nodejs:$PATH"`).
- **`NODE_ENV=production` is set on this machine**, so npm skips dev dependencies: use `npm ci --include=dev`, and `--include=dev` on any `npm i`, or Vite and TypeScript disappear.
- Check before pushing: `npm run build` (tsc + vite). Database: `npm i --no-save --include=dev @electric-sql/pglite@0.3 && node supabase/tests/delivery-rules.test.mjs` (32 checks).
- Visual checks: `npm run build && npx vite preview --port 4173`, then `node tools/shot.mjs "http://localhost:4173/#/" home 390,1280 <dir outside repo>`. For pages that need data, add a temporary entry HTML + tsx that mocks `supabase.from` / `rpc`, screenshot it, then delete both files. Stop any server you start.
- Commits go straight to `main` (the owner has authorized this): `git -c user.name="Raj56b" -c user.email="164117861+Raj56b@users.noreply.github.com" commit`.
- When patching files with JS string `replace`, a `$$` in the replacement becomes `$` (this once broke the SQL). Use the Edit tool or split/join.
- React effects must use block bodies (`useEffect(() => { … }, [])`): an arrow that returns a Promise (e.g. `window.scrollTo` in new Chrome) crashes on unmount.
- After any change to schema.sql or the notify function, tell the owner to re-run schema.sql and/or re-paste the function. Pushing doesn't deploy those.

## Open items
- Emails come from a personal Gmail and sometimes land in Spam. The lasting fix is the owner's own domain plus Resend or Brevo (not bought yet).
