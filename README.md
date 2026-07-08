# Resume Tailor

An AI-powered resume tailoring app. Upload a resume (.docx or .pdf), paste a
job description, and get back an ATS-optimized, truthful rewrite — with an
ATS score, JD match percentage, keyword gap analysis, and an editable preview
you can download as a clean, ATS-friendly .docx file.

## Stack

- Next.js 15 (App Router) + TypeScript
- Tailwind CSS (dark mode via class strategy)
- OpenAI API (`gpt-4o` by default) for the tailoring logic
- `mammoth` for reading `.docx` resumes, `pdf-parse` for `.pdf` resumes
- `docx` for generating the downloadable Word document
- `react-dropzone` for the upload experience
- `framer-motion` for animations, `lucide-react` for icons

No database is used — everything is stateless per request.

## Getting started

1. Install dependencies:

   ```bash
   npm install
   ```

2. Copy the environment example and add your OpenAI API key:

   ```bash
   cp .env.example .env.local
   ```

   Then edit `.env.local`:

   ```
   OPENAI_API_KEY=sk-your-real-key
   OPENAI_MODEL=gpt-4o
   ```

3. Run the dev server:

   ```bash
   npm run dev
   ```

4. Open [http://localhost:3000](http://localhost:3000).

## How it works

1. **Upload** — `ResumeUploader` sends the file to `POST /api/parse-resume`,
   which uses `mammoth` (.docx) or `pdf-parse` (.pdf) to extract plain text.
2. **Paste JD** — the job description is just plain text state on the page.
3. **Tailor** — clicking "Tailor Resume" calls `POST /api/tailor`, which
   sends both texts to OpenAI with a strict system prompt: preserve the
   original resume's contact info and section order exactly, never invent
   experience, companies, tools, dates, or projects — only rewrite what's
   real, and optimize keyword usage for ATS parsing. In the same call, the
   model scores the *original* resume against the JD and the *tailored*
   resume against the same JD, so you get a genuine before/after comparison
   rather than just one score. If a truthful 100% match isn't possible, the
   model reports what's genuinely missing instead of inventing it.
4. **Preview & edit** — contact info, summary, skills, experience, projects,
   education, and certifications are all editable before you download
   anything. The before/after ATS Score card, keyword comparison, and any
   genuine skill gaps are shown clearly in the UI.
5. **Download** — `POST /api/download` builds a clean `.docx` with the
   `docx` package: your contact info is rendered exactly as extracted from
   your original resume, sections follow the same order (Summary → Skills →
   Experience → Projects → Education → Certifications), and there are no
   tables, text boxes, or images — just headings, paragraphs, and bullet
   lists, which parses best in applicant tracking systems.

### A note on "preserving the original format"

Resumes can use wildly different layouts (two-column, tables, text boxes,
custom fonts). Rebuilding an arbitrary layout pixel-for-pixel from AI output
isn't reliable — and two-column/table layouts are actually bad for ATS
parsing anyway. This app takes the practical middle ground recruiters and
ATS systems both prefer: it copies your contact info verbatim, keeps a
consistent standard section order, and never touches your factual content —
but it renders that content as a clean single-column document rather than
attempting to clone your original file's exact visual styling.

## Notes

- This project was generated as complete source and has **not** been run
  through `npm install` / `next build` in the environment that produced it
  (no network access there). Do your first install and smoke test locally
  before relying on it.
- You'll need your own OpenAI API key with billing enabled; API usage is
  billed by OpenAI, not by this app.
- Nothing is persisted server-side — uploaded resumes and job descriptions
  live only in the browser tab's state for the duration of your session.
