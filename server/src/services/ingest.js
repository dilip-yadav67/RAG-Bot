// PDF -> page-wise text -> chunks
import { getDocument } from "pdfjs-dist/legacy/build/pdf.mjs";

export async function extractPages(buffer) {
  const pdf = await getDocument({ data: new Uint8Array(buffer), useSystemFonts: true }).promise;
  const pages = [];
  for (let i = 1; i <= pdf.numPages; i++) {
    const content = await (await pdf.getPage(i)).getTextContent();
    const text = content.items.map((item) => item.str).join(" ").replace(/\s+/g, " ").trim();
    if (text) pages.push({ page: i, text });
  }
  return { pages, totalPages: pdf.numPages };
}

// Sliding window. Koshish karte hain ki chunk kisi sentence ke end pe khatam ho.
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
    start = end - overlap; // thoda peeche aao, taaki baat beech mein na kate
  }
  return chunks.filter(Boolean);
}
