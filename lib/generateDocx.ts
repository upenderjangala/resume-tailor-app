import {
  Document,
  Packer,
  Paragraph,
  TextRun,
  HeadingLevel,
  AlignmentType,
  BorderStyle,
} from "docx";
import type { TailoredResume } from "@/types/resume";

const FONT = "Calibri";

function sectionHeading(text: string): Paragraph {
  return new Paragraph({
    heading: HeadingLevel.HEADING_2,
    spacing: { before: 280, after: 120 },
    border: {
      bottom: { style: BorderStyle.SINGLE, size: 6, color: "2FB8AB" },
    },
    children: [
      new TextRun({
        text: text.toUpperCase(),
        bold: true,
        size: 22,
        font: FONT,
        color: "1A1D24",
      }),
    ],
  });
}

function bulletParagraph(text: string): Paragraph {
  return new Paragraph({
    bullet: { level: 0 },
    spacing: { after: 60 },
    children: [new TextRun({ text, size: 21, font: FONT })],
  });
}

function plainParagraph(
  text: string,
  opts: { bold?: boolean; size?: number; color?: string; italics?: boolean } = {}
): Paragraph {
  return new Paragraph({
    spacing: { after: 80 },
    children: [
      new TextRun({
        text,
        bold: opts.bold ?? false,
        italics: opts.italics ?? false,
        size: opts.size ?? 21,
        font: FONT,
        color: opts.color ?? "1A1D24",
      }),
    ],
  });
}

/**
 * Renders the contact info block exactly as it appeared in the uploaded
 * resume. We split on newlines so a multi-line header (name on one line,
 * phone/email/links on the next) keeps its original line breaks rather
 * than being collapsed into a single paragraph.
 */
function contactInfoParagraphs(contactInfo: string): Paragraph[] {
  const lines = contactInfo
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  if (lines.length === 0) {
    return [plainParagraph("", {})];
  }

  return lines.map((line, i) =>
    new Paragraph({
      alignment: AlignmentType.LEFT,
      spacing: { after: i === 0 ? 40 : 20 },
      children: [
        new TextRun({
          text: line,
          bold: i === 0,
          size: i === 0 ? 32 : 19,
          font: FONT,
          color: i === 0 ? "1A1D24" : "555555",
        }),
      ],
    })
  );
}

/**
 * Builds a clean, ATS-friendly .docx file from tailored resume data.
 * Contact info is preserved exactly as extracted from the original resume,
 * and sections follow the same order the candidate's original resume used
 * (Summary -> Skills -> Experience -> Projects -> Education ->
 * Certifications), so the shape stays recognizable.
 * No tables, no text boxes, no images — just headings, paragraphs, and
 * bullet lists, which is what applicant tracking systems parse best.
 */
export async function buildResumeDocx(
  data: TailoredResume,
  fallbackName: string = "Tailored Resume"
): Promise<Buffer> {
  const children: Paragraph[] = [];

  if (data.contactInfo && data.contactInfo.trim().length > 0) {
    children.push(...contactInfoParagraphs(data.contactInfo));
  } else {
    children.push(
      new Paragraph({
        children: [
          new TextRun({ text: fallbackName, bold: true, size: 32, font: FONT }),
        ],
      })
    );
  }

  if (data.summary) {
    children.push(sectionHeading("Professional Summary"));
    children.push(plainParagraph(data.summary));
  }

  if (data.skills.length > 0) {
    children.push(sectionHeading("Skills"));
    children.push(plainParagraph(data.skills.join(" • ")));
  }

  if (data.experience.length > 0) {
    children.push(sectionHeading("Experience"));
    data.experience.forEach((job) => {
      children.push(
        plainParagraph(`${job.role} — ${job.company}`, { bold: true, size: 22 })
      );
      if (job.dates) {
        children.push(plainParagraph(job.dates, { italics: true, size: 19, color: "555555" }));
      }
      job.bullets.forEach((b) => children.push(bulletParagraph(b)));
    });
  }

  if (data.projects.length > 0) {
    children.push(sectionHeading("Projects"));
    data.projects.forEach((p) => {
      if (p.name) {
        children.push(plainParagraph(p.name, { bold: true, size: 21 }));
      }
      p.bullets.forEach((b) => children.push(bulletParagraph(b)));
    });
  }

  if (data.education.length > 0) {
    children.push(sectionHeading("Education"));
    data.education.forEach((e) => children.push(plainParagraph(e)));
  }

  if (data.certifications.length > 0) {
    children.push(sectionHeading("Certifications"));
    data.certifications.forEach((c) => children.push(bulletParagraph(c)));
  }

  const doc = new Document({
    sections: [
      {
        properties: {
          page: {
            margin: { top: 720, bottom: 720, left: 900, right: 900 },
          },
        },
        children,
      },
    ],
  });

  return Packer.toBuffer(doc);
}
