import { NextRequest, NextResponse } from "next/server";
import { buildResumeDocx } from "@/lib/generateDocx";
import type { TailoredResume } from "@/types/resume";

export const runtime = "nodejs";

interface DownloadRequestBody {
  resume: TailoredResume;
  candidateName?: string;
}

export async function POST(req: NextRequest): Promise<NextResponse> {
  try {
    const body = (await req.json()) as DownloadRequestBody;

    if (!body.resume) {
      return NextResponse.json(
        { error: "No resume data was provided." },
        { status: 400 }
      );
    }

    const buffer = await buildResumeDocx(
      body.resume,
      body.candidateName || "tailored-resume"
    );

    const safeName = (body.candidateName || "tailored-resume")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");

    return new NextResponse(buffer, {
      status: 200,
      headers: {
        "Content-Type":
          "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        "Content-Disposition": `attachment; filename="${safeName || "tailored-resume"}.docx"`,
      },
    });
  } catch (err) {
    console.error("download error:", err);
    const message =
      err instanceof Error ? err.message : "Failed to generate document.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
