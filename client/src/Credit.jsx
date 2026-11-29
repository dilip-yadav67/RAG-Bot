// Small "Built by" badge. Uses the existing theme colors, so it works in light and dark mode.
export default function Credit({ style }) {
  return (
    <div
      title="Built by Dilip Yadav"
      style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 8, fontSize: 12, color: "var(--mute)", ...style }}
    >
      <span
        aria-hidden="true"
        style={{
          width: 22, height: 22, borderRadius: 7, background: "var(--btn)", color: "var(--btn-ink)",
          display: "grid", placeItems: "center", fontSize: 10, fontWeight: 700, letterSpacing: ".02em",
        }}
      >
        DY
      </span>
      <span>Built by <b style={{ color: "var(--ink)", fontWeight: 600 }}>Dilip Yadav</b></span>
    </div>
  );
}
