import Credit from "./Credit";
import Icon, { ICONS } from "./Icon";
import { THEMES } from "./theme";

export default function Sidebar({ open, user, chats, activeId, docs, theme, onNew, onSelect, onDeleteChat, onDeleteDoc, onTheme, onLogout }) {
  const initials = user.name.split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase();

  return (
    <aside className={"side" + (open ? "" : " hide")}>
      <button className="sbtn" onClick={onNew}>
        <Icon d={ICONS.pencil} /> New chat
      </button>

      <div className="sec">Chats</div>
      <div className="list">
        {chats.length === 0 && <div className="empty">No chats yet</div>}
        {chats.map((c) => (
          <div key={c._id} className={"row" + (c._id === activeId ? " on" : "")}>
            <button className="sbtn" onClick={() => onSelect(c._id)}>{c.title}</button>
            <button className="x" aria-label="Delete chat" onClick={() => onDeleteChat(c._id)}>×</button>
          </div>
        ))}
      </div>

      <div className="sec">My documents</div>
      <div className="docs">
        {docs.length === 0 && <div className="empty">Click + to add a PDF</div>}
        {docs.map((d) => (
          <div key={d._id} className="row">
            <button className="sbtn" title={`${d.pages} pages, ${d.chunks} chunks`}>{d.name}</button>
            <button className="x" aria-label="Delete document" onClick={() => onDeleteDoc(d)}>×</button>
          </div>
        ))}
      </div>

      {/* Account area: everything stacked in one column */}
      <div style={{ display: "flex", flexDirection: "column", gap: 10, padding: "12px 10px 4px", borderTop: "1px solid var(--line)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span className="av">{initials}</span>
          <span style={{ flex: 1, minWidth: 0, fontSize: 14, fontWeight: 500, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
            {user.name}
          </span>
        </div>

        <div>
          <div style={{ fontSize: 12, color: "var(--mute)", fontWeight: 500, marginBottom: 6 }}>Mode</div>
          <div role="radiogroup" aria-label="Display mode" style={{ display: "flex", gap: 4 }}>
            {THEMES.map((t) => {
              const active = theme === t.id;
              return (
                <button
                  key={t.id} role="radio" aria-checked={active} onClick={() => onTheme(t.id)}
                  style={{
                    flex: 1, display: "flex", alignItems: "center", justifyContent: "center", gap: 5,
                    padding: "7px 2px", fontSize: 12, borderRadius: 9,
                    border: "1px solid " + (active ? "var(--ink)" : "var(--line)"),
                    background: active ? "var(--hover)" : "none", fontWeight: active ? 600 : 500,
                  }}
                >
                  <span style={{ width: 10, height: 10, borderRadius: "50%", background: t.swatch, border: "1px solid var(--line)" }} />
                  {t.label}
                </button>
              );
            })}
          </div>
        </div>

        <button className="sbtn" onClick={onLogout} style={{ justifyContent: "center", border: "1px solid var(--line)" }}>
          Logout
        </button>
      </div>
      <Credit style={{ padding: "8px 0 6px" }} />
    </aside>
  );
}
