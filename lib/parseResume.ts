import mammoth from "mammoth";

/**
 * Extracts plain text from an uploaded resume file buffer.
 * Supports .docx (via mammoth) and .pdf (via pdf-parse).
 */
export async function extractTextFromFile(
  buffer: Buffer,
  fileName: string
): Promise<string> {
  const lower = fileName.toLowerCase();

  if (lower.endsWith(".docx")) {
    const result = await mammoth.extractRawText({ buffer });
    return result.value.trim();
  }

  if (lower.endsWith(".pdf")) {
    // Lazy-required so this heavy parser only loads when actually needed,
    // and so it plays nicely with the Next.js server bundle.
    const pdfParse = (await import("pdf-parse")).default;
    const result = await pdfParse(buffer);
    return result.text.trim();
  }

  throw new Error(
    "Unsupported file type. Please upload a .docx or .pdf resume."
  );
}
