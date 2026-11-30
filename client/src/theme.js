// Three display modes: Day, Night and Colored. The choice is remembered in the browser.
export const THEMES = [
  { id: "light", label: "Day", swatch: "#ffffff" },
  { id: "dark", label: "Night", swatch: "#2b2b2b" },
  { id: "color", label: "Colored", swatch: "linear-gradient(135deg, #6a43ff, #2bb7ff)" },
];

const KEY = "theme";

export function getTheme() {
  try {
    const saved = localStorage.getItem(KEY);
    if (THEMES.some((t) => t.id === saved)) return saved;
  } catch {}
  // First visit: follow the device setting
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

export function applyTheme(id) {
  document.documentElement.setAttribute("data-theme", id);
  try { localStorage.setItem(KEY, id); } catch {}
}

// Runs once when the app loads, before the first screen is drawn (no flash of the wrong theme)
document.documentElement.setAttribute("data-theme", getTheme());
