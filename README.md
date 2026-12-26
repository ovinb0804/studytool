# StudyTool — GCE A/L Physical Science Study Companion

A Next.js (App Router, TypeScript, Tailwind CSS) + Supabase + Gemini API study web app built for **Sri Lankan G.C.E. (A/L) Physical Science (English Medium)**: **Combined Mathematics**, **Physics**, and **Chemistry**.

## Key Features
- **Google Sign-In & Sign-Up** via Supabase OAuth (with an instant **Local Preview Mode** when env keys aren't configured yet).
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

Even before filling in `.env.local`, the app runs smoothly in **Local Preview Mode** using browser `localStorage` and the pre-seeded NIE syllabus + starter A/L questions.

## Connecting Supabase (Google OAuth + Database)
1. Create a free project at [supabase.com](https://supabase.com).
2. Run [`supabase/schema.sql`](supabase/schema.sql) in the SQL Editor, then run [`supabase/seed.sql`](supabase/seed.sql) to pre-seed all 39 NIE syllabus units and starter questions.
3. In **Authentication → Providers → Google**, enable Google OAuth and add your callback URL: `https://<your-domain>/auth/callback` (and `http://localhost:3000/auth/callback` for local dev).
4. Copy your project URL & anon key into `.env.local`:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`

## Connecting Gemini AI (Vision OCR, Quiz Generation & PDF Ingestion)
1. Create an API key in [Google AI Studio](https://aistudio.google.com/).
2. Add `GEMINI_API_KEY=...` (and optionally `GEMINI_MODEL=gemini-2.5-flash`) to `.env.local`.
3. This activates live multimodal analysis in:
   - `/api/analyze` — reads multi-page handwritten note photos & Physics PDFs together against the unit's NIE Resource Book context.
   - `/api/generate-quiz` — creates unit-unlock exams and cumulative Term Test mock papers.
   - `/api/ingest-resource` — extracts Resource Book PDF notes and imports/unit-tags Past A/L Paper PDFs.
