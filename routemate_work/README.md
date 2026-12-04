# RouteMate

RouteMate stores users, trips, seat requests, and ratings in Supabase instead of browser localStorage.

## 1. Install and run

```bash
npm install
cp .env.example .env
npm run dev
```

On Windows PowerShell, use `Copy-Item .env.example .env` instead of `cp`.

## 2. Create the Supabase database

1. Create a project at https://supabase.com.
2. Open **SQL Editor** in your Supabase project.
3. Open `supabase_schema.sql`, copy its contents, paste them into SQL Editor, and run it.
4. Open **Project Settings → API** (or **Data API**) and copy the Project URL and publishable/anon key.
5. Put them in `.env`:

```env
VITE_SUPABASE_URL=https://YOUR_PROJECT_ID.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_PUBLISHABLE_OR_ANON_KEY
```

Restart the dev server after editing `.env`.

## 3. Data behavior

- The app reads the `users`, `trips`, `requests`, and `ratings` tables on startup.
- If all four tables are empty, it inserts the sample data from `src/data/seedData.ts` once.
- Changes made in the app are saved to Supabase.
- The selected demo user is kept in app memory and resets when the page is refreshed.

## Important security note

The included SQL policies are permissive so the college demo can be tested without a login system. They are **not suitable for a public production app**. Before public deployment, add Supabase Auth and restrict row access so users can only update their own profiles and permitted records. Never put a Supabase `service_role` or secret key in a frontend `.env` variable; use only the publishable/anon key in this React app.
