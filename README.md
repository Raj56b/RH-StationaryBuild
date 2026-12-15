# BookReady: School Book & Stationery Concierge

Parents snap their child's school book list. We buy the books and stationery, cover each book, print name labels, wrap them in plastic and deliver everything ready for school.

A mobile-first web app built with React, TypeScript, Vite and Tailwind CSS, backed by Supabase (auth, Postgres, storage) and hosted on GitHub Pages.

**To set it up and deploy it, follow [SETUP_AND_DEPLOY.md](SETUP_AND_DEPLOY.md).**

## Features

- **No sign-up wall.** Parents start ordering straight away. A password (or Google) is asked for only at the last step, and their photos stay in place.
- **4-step order form** with multiple children per order, camera upload of book lists, a typed item list and tappable stationery extras.
- **Live cover preview**: a notebook mockup showing the child's real name, school and grade on the chosen cover design.
- **Quote approval**: itemised quote with Approve and Request changes buttons.
- **8-stage tracking timeline**, plus a public tracker using order code and phone number that shows no personal details.
- **Family profile** filled in automatically from the first order. Saved children become one-tap auto-fill chips next time, and any order can be reordered.
- **Bank transfer slip upload** once the quote is ready.
- **Admin workspace**: search and filters, quote builder, status updates with customer notes, pre-written WhatsApp messages, and a printable A4 label sheet.

## Project layout

```
src/
  config/siteConfig.ts   ← business name, WhatsApp, bank details, cover names
  lib/                   ← Supabase client, order submission, uploads, helpers
  context/AuthContext    ← session + profile
  components/            ← UI kit, CoverPreview (SVG), StatusTimeline, uploader
  pages/                 ← Landing, Login, Orders, OrderDetail, Profile
  pages/order/           ← the 4-step wizard
  pages/admin/           ← dashboard, order workspace, label printing
supabase/schema.sql      ← tables, RLS, triggers, RPCs, storage bucket
.github/workflows/       ← GitHub Pages deployment
```

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Local dev server |
| `npm run build` | Type-check and build to `dist/` |
| `npm run preview` | Serve the built site locally |

## Security

- Secrets are never committed. `.env` is git-ignored, and CI reads keys from GitHub Secrets.
- Every table has Row-Level Security. Customers can only read their own data. Quote, status and payment fields can only be changed by admins or through checked database functions.
- Uploads go to a private bucket under each user's own folder and are shown through short-lived signed links.
