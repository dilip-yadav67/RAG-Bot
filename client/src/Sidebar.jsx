import Credit from "./Credit";
import Icon, { ICONS } from "./Icon";

export default function Sidebar({ open, user, chats, activeId, docs, onNew, onSelect, onDeleteChat, onDeleteDoc, onTheme, onLogout }) {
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

      <div className="prof">
        <span className="av">{initials}</span>
        <span style={{ flex: 1, minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{user.name}</span>
        <button className="ib" onClick={onTheme} aria-label="Toggle theme"><Icon d={ICONS.moon} /></button>
        <button className="ib" onClick={onLogout} aria-label="Logout" style={{ width: "auto", padding: "0 8px", fontSize: 13 }}>Logout</button>
      </div>
      <Credit style={{ padding: "2px 0 6px" }} />
    </aside>
  );
}
