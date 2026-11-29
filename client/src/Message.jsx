import { useState } from "react";
import Icon, { ICONS } from "./Icon";
import { renderMd } from "./markdown";

export default function Message({ msg }) {
  const [showSources, setShowSources] = useState(false);

  if (msg.role === "user") {
    return <div className="turn u"><div>{msg.content}</div></div>;
  }

  const sources = msg.sources || [];
  return (
    <div className="turn a">
      <div className="lg"><Icon d={ICONS.logo} size={16} sw={2.2} /></div>
      <div className={"body" + (msg.streaming ? " cur" : "")}>
        <div dangerouslySetInnerHTML={{ __html: renderMd(msg.content) }} />

        {!msg.streaming && sources.length > 0 && (
          <div className="srcrow">
            <button className="srcbtn" aria-expanded={showSources} onClick={() => setShowSources(!showSources)}>
              <Icon d={ICONS.logo} size={16} sw={2.2} /> {sources.length} sources
            </button>
            <div className={"srclist" + (showSources ? " open" : "")}>
              {sources.map((s) => (
                <div key={s.n}>
                  <b>[{s.n}] {s.file} · Page {s.page}</b>
                  <span>{s.text}...</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {!msg.streaming && msg.content && (
          <div className="tools">
            <button className="ib" aria-label="Copy" onClick={() => navigator.clipboard.writeText(msg.content)}>
              <Icon d={ICONS.copy} size={16} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
