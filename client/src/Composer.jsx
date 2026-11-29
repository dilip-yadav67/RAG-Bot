import { useRef, useState } from "react";
import Icon, { ICONS } from "./Icon";

export default function Composer({ busy, onSend, onUpload, uploadMsg, onDismiss }) {
  const [text, setText] = useState("");
  const textareaRef = useRef(null);
  const pickerRef = useRef(null);

  function submit() {
    const question = text.trim();
    if (!question || busy) return;
    onSend(question);
    setText("");
    if (textareaRef.current) textareaRef.current.style.height = "auto";
  }

  function onChange(e) {
    setText(e.target.value);
    e.target.style.height = "auto"; // the textarea grows with its content
    e.target.style.height = e.target.scrollHeight + "px";
  }

  return (
    <>
      {uploadMsg && (
        <div className="file show">
          <span>{uploadMsg}</span>
          <button className="ib" style={{ width: 20, height: 20 }} onClick={onDismiss} aria-label="Dismiss">×</button>
        </div>
      )}
      <div className="in">
        <input
          ref={pickerRef} type="file" accept="application/pdf" hidden
          onChange={(e) => { if (e.target.files[0]) onUpload(e.target.files[0]); e.target.value = ""; }}
        />
        <button className="ib" aria-label="Attach PDF" onClick={() => pickerRef.current.click()}>
          <Icon d={ICONS.plus} size={20} />
        </button>
        <textarea
          ref={textareaRef} rows={1} value={text} onChange={onChange}
          onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); submit(); } }}
          placeholder="Ask anything about your notes" aria-label="Message"
        />
        <button className="snd" aria-label="Send" disabled={busy || !text.trim()} onClick={submit}>
          <Icon d={ICONS.send} sw={2.6} />
        </button>
      </div>
    </>
  );
}
