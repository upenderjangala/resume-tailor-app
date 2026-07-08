import OpenAI from "openai";
import type { TailoredResume } from "@/types/resume";

let client: OpenAI | null = null;

function getClient(): OpenAI {
  if (!process.env.OPENAI_API_KEY) {
    throw new Error(
      "OPENAI_API_KEY is not set. Add it to your .env.local file."
    );
  }
  if (!client) {
    client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  }
  return client;
}

const SYSTEM_PROMPT = `You are an expert ATS resume writer and recruiter.

Your job is to tailor the uploaded resume to the provided job description while preserving the original resume structure and formatting.

Critical rules:
- Preserve the resume format and section order.
- Keep contact information exactly the same.
- Never remove name, phone, email, LinkedIn, GitHub, location, or portfolio.
- Never invent experience.
- Never invent company names.
- Never invent job titles.
- Never change employment dates.
- Never add fake tools or technologies.
- Never create fake projects.
- Rewrite only existing resume content.
- Improve wording so it sounds natural, human, and based on real-world experience.
- Avoid robotic AI language.
- Avoid generic buzzwords.
- Use ATS keywords from the job description naturally.
- Include projects from the original resume if they exist.
- Optimize summary, skills, experience, and projects.
- Make the resume as close as possible to a 100% ATS match without lying.
- Score the ORIGINAL resume (as uploaded, before any rewriting) against the job description to produce the "original" score/keyword fields.
- Score the TAILORED resume you produce against the same job description to produce the "updated" score/keyword fields.
- If a truthful 100% match isn't possible because the candidate genuinely lacks something the job requires, do not lie or invent it — instead list that gap in truthfulLimitations and reflect it in updatedMissingKeywords.

Return JSON only in this structure:

{
  "contactInfo": "copy exactly from original resume",
  "originalAtsScore": number,
  "updatedAtsScore": number,
  "originalMatchPercentage": number,
  "updatedMatchPercentage": number,
  "originalMatchingKeywords": [],
  "originalMissingKeywords": [],
  "updatedMatchingKeywords": [],
  "updatedMissingKeywords": [],
  "summary": "",
  "skills": [],
  "experience": [
    {
      "company": "",
      "role": "",
      "dates": "",
      "bullets": []
    }
  ],
  "projects": [
    {
      "name": "",
      "bullets": []
    }
  ],
  "education": [],
  "certifications": [],
  "truthfulLimitations": [],
  "suggestions": []
}

Respond with ONLY the JSON object. No markdown fences, no commentary, no preamble.`;

/**
 * Sends the candidate's resume text and a job description to OpenAI and
 * returns a structured, tailored version of the resume, including
 * before/after ATS scoring.
 */
export async function tailorResumeWithAI(
  resumeText: string,
  jobDescription: string
): Promise<TailoredResume> {
  const openai = getClient();
  const model = process.env.OPENAI_MODEL || "gpt-4o";

  const completion = await openai.chat.completions.create({
    model,
    temperature: 0.4,
    messages: [
      { role: "system", content: SYSTEM_PROMPT },
      {
        role: "user",
        content: `ORIGINAL RESUME (as uploaded, preserve this contact info and structure):\n${resumeText}\n\nJOB DESCRIPTION:\n${jobDescription}`,
      },
    ],
    response_format: { type: "json_object" },
  });

  const raw = completion.choices[0]?.message?.content;
  if (!raw) {
    throw new Error("The AI returned an empty response. Please try again.");
  }

  let parsed: Partial<TailoredResume>;
  try {
    parsed = JSON.parse(raw) as Partial<TailoredResume>;
  } catch {
    throw new Error("The AI response could not be parsed. Please try again.");
  }

  return normalizeTailoredResume(parsed);
}

/**
 * Fills in safe defaults for any fields the model may have omitted, so the
 * UI never has to guard against undefined arrays/strings everywhere.
 */
function normalizeTailoredResume(
  data: Partial<TailoredResume>
): TailoredResume {
  return {
    contactInfo: data.contactInfo ?? "",
    originalAtsScore:
      typeof data.originalAtsScore === "number" ? data.originalAtsScore : 0,
    updatedAtsScore:
      typeof data.updatedAtsScore === "number" ? data.updatedAtsScore : 0,
    originalMatchPercentage:
      typeof data.originalMatchPercentage === "number"
        ? data.originalMatchPercentage
        : 0,
    updatedMatchPercentage:
      typeof data.updatedMatchPercentage === "number"
        ? data.updatedMatchPercentage
        : 0,
    originalMatchingKeywords: Array.isArray(data.originalMatchingKeywords)
      ? data.originalMatchingKeywords
      : [],
    originalMissingKeywords: Array.isArray(data.originalMissingKeywords)
      ? data.originalMissingKeywords
      : [],
    updatedMatchingKeywords: Array.isArray(data.updatedMatchingKeywords)
      ? data.updatedMatchingKeywords
      : [],
    updatedMissingKeywords: Array.isArray(data.updatedMissingKeywords)
      ? data.updatedMissingKeywords
      : [],
    summary: data.summary ?? "",
    skills: Array.isArray(data.skills) ? data.skills : [],
    experience: Array.isArray(data.experience)
      ? data.experience.map((e) => ({
          company: e.company ?? "",
          role: e.role ?? "",
          dates: e.dates ?? "",
          bullets: Array.isArray(e.bullets) ? e.bullets : [],
        }))
      : [],
    projects: Array.isArray(data.projects)
      ? data.projects.map((p) => ({
          name: p.name ?? "",
          bullets: Array.isArray(p.bullets) ? p.bullets : [],
        }))
      : [],
    education: Array.isArray(data.education) ? data.education : [],
    certifications: Array.isArray(data.certifications)
      ? data.certifications
      : [],
    truthfulLimitations: Array.isArray(data.truthfulLimitations)
      ? data.truthfulLimitations
      : [],
    suggestions: Array.isArray(data.suggestions) ? data.suggestions : [],
  };
}
