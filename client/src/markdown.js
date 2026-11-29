// Chhota markdown renderer: bold, lists, paragraphs aur [1] citations.
// Pehle saara text escape karte hain, isliye dangerouslySetInnerHTML safe rehta hai.
const escape = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export function renderMd(text) {
  const out = [];
  let list = null;
  const closeList = () => {
    if (list) out.push(`</${list}>`);
    list = null;
  };

  for (const line of escape(text).split("\n")) {
    const ordered = line.match(/^\s*\d+[.)]\s+(.*)/);
    const bullet = line.match(/^\s*[-*]\s+(.*)/);
    if (ordered || bullet) {
      const kind = ordered ? "ol" : "ul";
      if (list !== kind) {
        closeList();
        out.push(`<${kind}>`);
        list = kind;
      }
      out.push(`<li>${(ordered || bullet)[1]}</li>`);
    } else if (line.trim()) {
      closeList();
      out.push(`<p>${line}</p>`);
    } else {
      closeList();
    }
  }
  closeList();

  return out
    .join("")
    .replace(/\*\*(.+?)\*\*/g, "<b>$1</b>")
    .replace(/\[(\d)\]/g, "<sup style='font-weight:600;color:var(--mute)'>[$1]</sup>");
}
