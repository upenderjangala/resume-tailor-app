import { NextRequest, NextResponse } from "next/server";
import { extractTextFromFile } from "@/lib/parseResume";
import type { ParseResumeResponse, ApiErrorResponse } from "@/types/resume";

export const runtime = "nodejs";

export async function POST(
  req: NextRequest
): Promise<NextResponse<ParseResumeResponse | ApiErrorResponse>> {
  try {
    const formData = await req.formData();
    const file = formData.get("file");

    if (!file || !(file instanceof File)) {
      return NextResponse.json(
        { error: "No file was uploaded." },
        { status: 400 }
      );
    }

    const allowed = [".docx", ".pdf"];
    const lowerName = file.name.toLowerCase();
    if (!allowed.some((ext) => lowerName.endsWith(ext))) {
      return NextResponse.json(
        { error: "Only .docx and .pdf resumes are supported." },
        { status: 400 }
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const text = await extractTextFromFile(buffer, file.name);

    if (!text || text.length < 20) {
      return NextResponse.json(
        {
          error:
            "Couldn't find readable text in that file. Try a different export of your resume.",
        },
        { status: 422 }
      );
    }

    return NextResponse.json({ text, fileName: file.name });
  } catch (err) {
    console.error("parse-resume error:", err);
    const message =
      err instanceof Error ? err.message : "Failed to parse resume file.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
