# Setup & Deploy Guide

This guide takes you from an empty Supabase account to a live site on GitHub Pages. It takes about 20 minutes, and you don't need to write any code.

**What you need:** a free [Supabase](https://supabase.com) account, this GitHub repository, and (for local testing only) [Node.js 20.19+](https://nodejs.org).

---

## 1. Create the Supabase project

1. Go to [supabase.com/dashboard](https://supabase.com/dashboard) and click **New project**. Pick a name, a strong database password and the region closest to your customers.
2. Wait for it to finish setting up (about 2 minutes).
3. Open **SQL Editor → New query**, paste the whole of [`supabase/schema.sql`](supabase/schema.sql) and click **Run**.
   - This creates the tables, the security rules (RLS), the order tracker, and the private `order-uploads` storage bucket.
   - It is safe to run again later. It updates things instead of duplicating them.
4. Open **Project Settings → API** and copy two values. You'll need them in steps 4 and 5:
   - **Project URL**, which looks like `https://abcdxyz.supabase.co`
   - **anon public** key, a long string starting with `eyJ…`

> The anon key is designed to be public. Your data stays private because every table has Row-Level Security: customers only see their own orders, and only admins see everyone's. **Never** use the `service_role` key in this project.

## 2. Configure sign-in

Open **Authentication** in the Supabase dashboard.

### a. Tell Supabase your site's address

Under **URL Configuration**:

- **Site URL:** `https://<your-github-username>.github.io/<repo-name>/`
- **Redirect URLs:** add both of these:
  - `https://<your-github-username>.github.io/<repo-name>/**`
  - `http://localhost:5173/**` (for local testing)

Without this, Google sign-in and password-reset links will send people to the wrong place.

### b. Optional: turn off "Confirm email" for one-step checkout

Under **Sign In / Providers → Email**, switch off **Confirm email**.

With it off, a parent who sets a password at the end of the order form is signed in straight away and the order goes through in one tap. With it on, they must click a link in their inbox first. The app handles that case, keeping their photos in the open tab, but it adds a step.

### c. Optional: enable "Continue with Google"

1. In [Google Cloud Console](https://console.cloud.google.com/apis/credentials), create a project, then **Create credentials → OAuth client ID → Web application**.
2. Under **Authorised redirect URIs** add the callback URL Supabase shows on its Google provider page. It looks like `https://abcdxyz.supabase.co/auth/v1/callback`.
3. Copy the **Client ID** and **Client secret** into Supabase **Sign In / Providers → Google** and enable it.

If you skip this, the Google button will show an error when tapped. Email and password sign-in still works.

## 3. Make yourself an admin

1. Open your site (or run it locally, see step 4) and create an account with your own email, either on the **Sign in** page or by placing a test order.
2. In Supabase **SQL Editor**, run:

   ```sql
   update public.profiles set role = 'admin' where email = 'you@example.com';
   ```

3. Sign out and back in. An **Admin** link appears in the menu, at `#/admin`.

Repeat for any staff member. To remove admin rights, set `role = 'customer'`.

## 4. Run it on your computer (optional)

```bash
npm install
cp .env.example .env      # Windows PowerShell: copy .env.example .env
```

Open `.env` and paste your Project URL and anon key:

```
VITE_SUPABASE_URL=https://abcdxyz.supabase.co
VITE_SUPABASE_ANON_KEY=eyJ...
```

Then:

```bash
npm run dev
```

Open the address it prints (usually http://localhost:5173).

If `.env` is missing, the site still opens in **preview mode** with a yellow banner. You can click around, but sign-in and ordering are switched off.

`.env` is listed in `.gitignore`, so it is never committed.

## 5. Deploy to GitHub Pages

### a. Add your keys as repository secrets

In your GitHub repository go to **Settings → Secrets and variables → Actions → New repository secret** and add:

| Name | Value |
| --- | --- |
| `VITE_SUPABASE_URL` | your Project URL |
| `VITE_SUPABASE_ANON_KEY` | your anon public key |

### b. Switch Pages to GitHub Actions

Go to **Settings → Pages → Build and deployment → Source** and choose **GitHub Actions**. Do **not** use "Deploy from a branch": that would publish the raw source files instead of the built site.

### c. Push to `main`

Every push to `main` runs [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml), which builds the site with your secrets and publishes it. Watch it under the **Actions** tab. When it's green, your site is live at:

```
https://<your-github-username>.github.io/<repo-name>/
```

To redeploy without a code change, open **Actions → Deploy to GitHub Pages → Run workflow**.

The site uses hash-based links (for example `…/#/orders/123`), so refreshing any page or opening a shared link never shows a GitHub 404.

## 6. Make it yours

Everything business-specific lives in one file: [`src/config/siteConfig.ts`](src/config/siteConfig.ts).

| Setting | What it does |
| --- | --- |
| `businessName`, `tagline`, `serviceArea` | Shown in the header, footer and messages |
| `currencySymbol` | Defaults to `LKR` |
| `whatsappNumber` | Your number in international format **without** `+` or spaces, e.g. `94771234567` |
| `defaultCountryCode` | Turns local numbers like `0771234567` into WhatsApp links. `94` is Sri Lanka |
| `supportEmail` | Shown in the footer |
| `defaultDeliveryFee` | Pre-filled in the admin quote builder |
| `bankTransfer` | Bank name, branch, account name and number shown to bank-transfer customers |
| `coverDesigns`, `plasticTypes` | Names and descriptions of cover styles and plastic options |
| `stationeryAddons` | The tappable extras in step 2 of the order form |
| `itemSuggestions`, `brandSuggestions` | Dropdown suggestions when a parent types items instead of uploading a photo |

Commit and push. The site redeploys automatically.

## 7. Email and WhatsApp notifications

Once this is set up, the site sends these messages by itself:

| When | Who is told | How |
| --- | --- | --- |
| A customer places an order | Customer, and you | Email to the customer; email + Telegram (or WhatsApp) to you |
| You send or revise a quote | Customer | Email with the full quote and an **Approve** button |
| The customer approves, asks for changes or uploads a slip | You | Email + Telegram (or WhatsApp) |
| The order goes out for delivery, is delivered or cancelled | Customer | Email |

WhatsApp messages **to customers** stay one tap: after **Send quote**, a green **Send quote on WhatsApp** button appears with the message ready. Fully automatic WhatsApp to customers needs Meta's paid WhatsApp Business API.

Emails go out from your Gmail account (free, up to about 500 a day). Instant alerts to you go to **Telegram** (free bot) and/or **WhatsApp** through [CallMeBot](https://www.callmebot.com/), a free service that can only message your own number. Set up either or both.

### a. Get a Gmail app password

1. Your Google account needs 2-Step Verification turned on.
2. Open <https://myaccount.google.com/apppasswords>, create one named `BookReady`, and copy the 16-letter password.

### b. Set up instant alerts to your phone

**Telegram (recommended, always available):**

1. Install Telegram and open a chat with **@BotFather**. Send `/newbot`, pick a name (e.g. `BookReady alerts`) and a username ending in `bot`. BotFather replies with a **token** like `123456:ABC...`.
2. Open a chat with your new bot and send it any message, e.g. `hi`.
3. In a browser, open `https://api.telegram.org/bot<TOKEN>/getUpdates` (put your token after `bot`). Find `"chat":{"id":` and copy the number after it. That's your **chat ID**.

**WhatsApp via CallMeBot (when they have space):** open the WhatsApp page on [callmebot.com](https://www.callmebot.com/blog/free-api-whatsapp-messages/) and follow its steps: save their number and send the activation message from **your** WhatsApp. They reply with your `apikey`. If it says the bot is full, use Telegram for now and add this later.

### c. Deploy the function

1. Supabase → **Edge Functions** → **Deploy a new function** → **Via Editor**.
2. Name it `notify`. Replace the sample code with everything in [`supabase/functions/notify/index.ts`](supabase/functions/notify/index.ts), then **Deploy**.
3. Open the function's settings and turn **off** JWT verification ("Verify JWT" / "Enforce JWT verification"). The function checks its own secret instead.

### d. Add the secrets

Supabase → **Edge Functions** → **Secrets**. Add:

| Name | Value |
| --- | --- |
| `GMAIL_USER` | your Gmail address, e.g. `rajeewa56b@gmail.com` |
| `GMAIL_APP_PASSWORD` | the app password from step a |
| `ADMIN_EMAIL` | where your alerts go (can be the same Gmail) |
| `TELEGRAM_BOT_TOKEN` | the token from BotFather |
| `TELEGRAM_CHAT_ID` | your chat ID from step b |
| `CALLMEBOT_PHONE` | your WhatsApp number with country code, e.g. `94777280210` |
| `CALLMEBOT_APIKEY` | the key from step b |
| `WEBHOOK_SECRET` | any long random text you make up, e.g. 30 letters and numbers |
| `SITE_URL` | `https://<user>.github.io/<repo>/` |

Leave out the `TELEGRAM_` or `CALLMEBOT_` secrets you don't use. A secret added later is picked up within a minute or so, without redeploying.

### e. Connect it to orders

The database calls the function whenever an order changes. It needs two values, stored privately in Supabase Vault.

1. Make sure you have run the latest [`supabase/schema.sql`](supabase/schema.sql) (it adds the trigger).
2. In the **SQL Editor**, run this once, using your project ref and the same text as your `WEBHOOK_SECRET`:

   ```sql
   select vault.create_secret('https://<project-ref>.supabase.co/functions/v1/notify', 'notify_url');
   select vault.create_secret('<your WEBHOOK_SECRET>', 'notify_secret');
   ```

   To change one later: `select vault.update_secret((select id from vault.secrets where name = 'notify_secret'), '<new value>');`

Test it by placing an order. You should get the alerts within a few seconds. If nothing arrives, open **Edge Functions → notify → Logs**; each order shows what was sent or why it failed.

---

## Day-to-day use

1. A parent places an order. It appears in **Admin** under **Pending quote**.
2. Open it, check the book-list photos, fill in the **Quote** and press **Send quote**. The customer gets an email (step 7).
3. Press **Send quote on WhatsApp**. The quote message opens in your own WhatsApp, ready to send.
4. The parent taps **Approve quote** (or **Request changes**) on their order page.
5. Move the order along with **Move to …**. Add a note if the customer should see one.
6. Press **Print labels** for a ready-to-print A4 sheet of name stickers.
7. For bank transfers, check the uploaded slip and press **Mark as paid**.
8. At handover, the **customer** confirms delivery, not you:
   - When the order is **Out for Delivery**, the customer's order page shows **Got your books?** They sign there with a finger, on their own phone, and tap **Confirm I received my order**. The order moves to **Delivered** by itself, and you get an email and Telegram alert.
   - If they can't sign on their phone, they read out the 4-digit **delivery code** from their order page. Enter it under **Proof of delivery** and press **Confirm with code**. After 5 wrong codes it locks, and the customer has to sign instead.
   - Nobody can write a confirmation for the customer, admins included. The database refuses it, and their signature file can't be deleted.
   - If nobody can confirm (for example a neighbour takes the parcel), move the order to **Delivered** yourself and fill in **Received by**. It shows as **Marked delivered by BookReady**, so you can always tell it apart from a customer confirmation.
   - **Take photo** adds an optional picture of the package at the door.

## Troubleshooting

| Problem | Fix |
| --- | --- |
| Yellow "Preview mode" banner on the live site | The GitHub secrets are missing or misspelled. Add them (step 5a) and re-run the workflow. |
| Google sign-in returns to the wrong page or errors | Check the Site URL and Redirect URLs (step 2a) and the Google redirect URI (step 2c). |
| "Order not found" or empty Admin page | Make sure you ran `schema.sql` and promoted your account (step 3), then sign out and in again. |
| Upload fails with a size error | Each file must be under 5 MB. Large phone photos are shrunk automatically; very large PDFs are not. |
| Password reset link says it expired | Open the link on the same device and browser where you requested it. |
