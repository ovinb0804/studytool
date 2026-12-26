# StudyTool — GCE A/L Physical Science Study Companion

A Next.js (App Router, TypeScript, Tailwind CSS) + Supabase + Gemini API study web app built for **Sri Lankan G.C.E. (A/L) Physical Science (English Medium)**: **Combined Mathematics**, **Physics**, and **Chemistry**.

## Key Features
- **Google Sign-In & Sign-Up** via Supabase OAuth (with an instant **Local Preview Mode** when env keys aren't configured yet).
- **3 Study Themes** persisted in browser storage with zero flash on load:
  - **Light** (Warm paper)
  - **Dark** (Low-glare slate)
  - **Red** (Late-night dark red / low blue light for studying at night)
- **Tuition Timetable Setup** supporting different class formats:
  - **Handwritten Notes** (Combined Maths, Chemistry)
  - **Tute PDF + Worked Sums** (Physics)
- **Non-Blocking Priority Daily Submissions** on the Today Dashboard with multi-photo camera capture, client-side image compression, PDF tute uploads, and a quick **No Class** skip toggle.
- **Pre-Seeded NIE Syllabus & Resource Books** (39 official English-medium units across Physics, Chemistry, and Combined Maths with exact Grade/Term mappings, competency levels, key KaTeX equations, and learning outcomes) + PDF Resource Book ingestion in `/library`.
- **Unit Completion Unlock**: Marking any unit **Completed** unlocks its **Past A/L questions** and style-matched **AI Unit Exam** (5-option MCQs & multi-part structured marking schemes).
- **Term Test Practice Mode** (`/practice?tab=term`): Build cumulative Term Tests strictly from units covered up to **Grade 12 Term 1–3**, **Grade 13 Term 1–3**, **My Completed Units**, or **Custom Units**, in either **Tutor Mode** (hints + instant step-by-step explanations) or **Exam Mode** (timed + unit-by-unit weak-area breakdown).

## Quick Start (Local)

```bash
npm install
cp .env.example .env.local
npm run dev
```

## Database Migrations (Supabase)

Run the two idempotent migrations in order:

- `supabase/migrations/20261226000001_initial_schema.sql` — tables, RLS policies, Google OAuth profile trigger, private `study-media` Storage bucket + policies.
- `supabase/migrations/20261226000002_seed_syllabus.sql` — 39 pre-seeded NIE syllabus units + 19 starter questions.

Either push via Supabase CLI:
```bash
npx supabase link --project-ref <your-project-ref>
npx supabase db push
```
Or paste each file's contents into the **Supabase Dashboard → SQL Editor** and click **Run**.

## Vercel Environment Variables Checklist

Add these in **Vercel → Project Settings → Environment Variables** (for Production & Preview):

| Variable | Required | Where to find it |
| :--- | :--- | :--- |
| `NEXT_PUBLIC_SUPABASE_URL` | Yes | Supabase → Settings → API → Project URL *(auto-added if using Vercel Supabase integration)* |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Yes | Supabase → Settings → API → `anon` public key *(auto-added if using Vercel Supabase integration)* |
| `SUPABASE_SERVICE_ROLE_KEY` | Optional | Supabase → Settings → API → `service_role` secret key (server only) |
| `GEMINI_API_KEY` | Yes (for live AI) | Google AI Studio (`aistudio.google.com`) |
| `GEMINI_MODEL` | Optional | Defaults to `gemini-2.5-flash` |
| `NEXT_PUBLIC_SITE_URL` | Recommended | Your deployed Vercel URL, e.g. `https://your-app.vercel.app` (no trailing slash) |

## Google Sign-In Setup (Supabase + Google Cloud)

1. In **Google Cloud Console → APIs & Services → Credentials**, create an **OAuth 2.0 Client ID** (Web application).
2. Under **Authorized redirect URIs**, add Supabase's callback URL:
   `https://<your-project-ref>.supabase.co/auth/v1/callback`
3. In **Supabase Dashboard → Authentication → Providers → Google**, enable Google and paste your **Client ID** and **Client Secret**.
4. In **Supabase Dashboard → Authentication → URL Configuration**:
   - **Site URL:** `https://your-app.vercel.app`
   - **Additional Redirect URLs:**
     - `https://your-app.vercel.app/auth/callback`
     - `http://localhost:3000/auth/callback`
