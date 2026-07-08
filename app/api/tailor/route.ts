import { NextRequest, NextResponse } from "next/server";
import { tailorResumeWithAI } from "@/lib/openai";
import type {
  TailorRequestBody,
  TailoredResume,
  ApiErrorResponse,
} from "@/types/resume";

export const runtime = "nodejs";

export async function POST(
  req: NextRequest
): Promise<NextResponse<TailoredResume | ApiErrorResponse>> {
  try {
    const body = (await req.json()) as TailorRequestBody;
    const resumeText = body.resumeText?.trim();
    const jobDescription = body.jobDescription?.trim();

    if (!resumeText || !jobDescription) {
      return NextResponse.json(
        { error: "Both resumeText and jobDescription are required." },
        { status: 400 }
      );
    }

    if (resumeText.length < 50) {
      return NextResponse.json(
        { error: "That resume text looks too short to tailor meaningfully." },
        { status: 400 }
      );
    }

    const result = await tailorResumeWithAI(resumeText, jobDescription);
    return NextResponse.json(result);
  } catch (err) {
    console.error("tailor error:", err);
    const message =
      err instanceof Error ? err.message : "Failed to tailor resume.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
