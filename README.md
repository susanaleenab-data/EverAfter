# EverAfter

A wedding and engagement invitation website builder.

## Included in this starter

- Responsive landing page
- Invitation editor with live preview
- Six selectable visual themes
- Wedding, engagement, save-the-date and anniversary event types
- Draft persistence in the browser
- Local preview links for testing
- Supabase client configuration
- Initial PostgreSQL schema and row-level security policies
- Public invitation route and Google Maps / calendar links

## 1. Requirements

Install Node.js LTS (includes npm) and VS Code.

## 2. Run locally

Open this folder in VS Code, then open the terminal:

```bash
npm install
npm run dev
```

Open the local URL printed by Vite, usually `http://localhost:5173`.

## 3. Test the first flow

1. Select **Create invitation**.
2. Enter both names and some event details.
3. Switch between the six themes.
4. Watch the live preview update.
5. Select **Save and open invitation**.
6. Without Supabase configured, the invitation is saved in this browser's local storage for a local prototype.

Important: local-storage invitations are not public links and are only available in the same browser. Real shareable links require the Supabase setup below and deployment.

## 4. Connect Supabase

1. Create a Supabase project.
2. Open **SQL Editor** in Supabase.
3. Run the contents of `supabase/schema.sql`.
4. Copy the Project URL and anon/public key from Project Settings → API.
5. Copy `.env.example` to a new file named `.env`.
6. Add your project values:

```env
VITE_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY
```

7. Restart Vite after editing `.env`.

### Important MVP security note

The starter schema includes owner-based policies, but the current builder is a local-first prototype and does not yet implement sign-in or attach an authenticated `owner_id`. Do not treat it as production-ready or publish private customer data until authentication, ownership checks, and the save flow are completed. The next milestone is Supabase Auth + secure owner-linked saving.

## 5. Build for deployment

```bash
npm run build
```

The production files are generated in `dist/`.

## Planned next milestones

1. Supabase authentication and owner dashboard
2. Secure photo uploads to Supabase Storage
3. Proper public invitation publishing with unique slugs
4. Multiple event schedules
5. RSVP form and couple response dashboard
6. QR code and downloadable PDF
7. Custom domain and premium themes
