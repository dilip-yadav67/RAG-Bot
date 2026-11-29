// PDF -> page-wise text -> chunks
import { getDocument } from "pdfjs-dist/legacy/build/pdf.mjs";

export async function extractPages(buffer) {
  const pdf = await getDocument({ data: new Uint8Array(buffer), useSystemFonts: true }).promise;
  const totalPages = pdf.numPages;
  const pages = [];
  try {
    for (let i = 1; i <= totalPages; i++) {
      const page = await pdf.getPage(i);
      const content = await page.getTextContent();
      const text = content.items.map((item) => item.str).join(" ").replace(/\s+/g, " ").trim();
      if (text) pages.push({ page: i, text });
      page.cleanup(); // free this page's memory before moving on
    }
  } finally {
    await pdf.destroy(); // release the whole document
  }
  return { pages, totalPages };
}

// Sliding window. We try to end each chunk at the end of a sentence.
export function splitText(text, size, overlap) {
  const chunks = [];
  let start = 0;
  while (start < text.length) {
    let end = Math.min(start + size, text.length);
    if (end < text.length) {
      const lastStop = text.lastIndexOf(". ", end);
      if (lastStop > start + size * 0.5) end = lastStop + 1;
    }
    chunks.push(text.slice(start, end).trim());
    if (end >= text.length) break;
    start = end - overlap; // step back a little so ideas aren't cut in half
  }
  return chunks.filter(Boolean);
}
