# FinPulse Cloud Sync (Supabase)

FinPulse normally stores everything in your browser's local storage, with JSON
export/import in the Sync modal. Cloud sync is optional: when configured, the
same JSON snapshot is also kept in your own Supabase project (one row per
user), so your data follows you across devices and survives a cleared browser.

- Sign-in is by email magic link (no password).
- Local data is always saved first; cloud errors never delete local data.
- On first sign-in on a device that has your data, the local snapshot is
  uploaded (first-login migration). On a new device, the newer cloud copy is
  downloaded. After that, changes sync automatically (debounced by ~2 seconds).
- Row Level Security means each signed-in user can only read/write their own
  row, so the public "anon" key below is safe to ship in the browser.

## 1. Create a Supabase project

1. Go to <https://supabase.com>, sign in, and click **New project**.
2. Pick a name (e.g. `finpulse`), a strong database password (store it in your
   password manager — the app never needs it), and a region near you
   (e.g. Mumbai / ap-south-1).
3. Wait for the project to finish provisioning.

## 2. Create the table and security policies

1. In the Supabase dashboard open **SQL Editor → New query**.
2. Paste the contents of [`supabase/schema.sql`](supabase/schema.sql) and click
   **Run**. This creates the `finpulse_state` table, enables Row Level
   Security, and adds policies so authenticated users can select/insert/update
   only their own row (`auth.uid() = user_id`).

## 3. Enable email auth and redirect URLs

1. Go to **Authentication → Providers** and make sure **Email** is enabled
   (magic links are on by default).
2. Go to **Authentication → URL Configuration**:
   - **Site URL**: `https://finance-583.netlify.app`
   - **Redirect URLs**: add both
     - `https://finance-583.netlify.app`
     - `http://localhost:5173` (for local development)
3. Optional but recommended: **Authentication → Providers → Email** — turn off
   "Allow new users to sign up" *after* you have signed in once, if you want
   to be the only account that can ever be created.

## 4. Get your project URL and anon key

In the Supabase dashboard: **Project Settings → API**. You need:

- **Project URL** — looks like `https://<project-ref>.supabase.co`
- **anon / public key** — the long key labelled `anon` `public`
  (never use the `service_role` key in this app).

## 5. Set environment variables

Local development — copy `.env.example` to `.env` and fill in the values:

```bash
cp .env.example .env
```

```env
VITE_SUPABASE_URL=https://<project-ref>.supabase.co
VITE_SUPABASE_ANON_KEY=<your anon public key>
```

Netlify (production):

1. Open your site in Netlify → **Site configuration → Environment variables**.
2. Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` with the same values.
3. Redeploy the site (Deploys → Trigger deploy) so Vite picks them up at
   build time. Vite env vars are baked in during `npm run build`, so changing
   them always needs a redeploy.

`.env` is gitignored; never commit real keys. If the variables are missing,
the app runs exactly as before and the Sync modal's Cloud Sync tab explains
that cloud sync is not configured.

## 6. First sign-in (migration)

1. Open FinPulse **on the device/browser that already has your data**.
2. Open the **Sync** modal → **Cloud Sync** tab → enter your email →
   **Email Me a Magic Link**.
3. Open the link from your inbox on the same device. You are signed in and
   your current local data is uploaded to your account automatically.
4. On any other device, open FinPulse, sign in with the same email, and the
   cloud copy downloads. From then on, edits on any signed-in device sync
   automatically; the Cloud Sync tab shows status and last-synced time, and
   has **Sync Now** / **Sign Out** buttons.

Keep using JSON export occasionally as an extra backup — it still works
exactly as before, signed in or not.
