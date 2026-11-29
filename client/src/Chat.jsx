import { useEffect, useRef } from "react";
import Composer from "./Composer";
import Message from "./Message";

const IDEAS = ["Summarize this document", "List the important questions", "What are the key definitions?"];

export default function Chat({ messages, busy, onSend, onUpload, uploadMsg, onDismissUpload }) {
  const endRef = useRef(null);
  useEffect(() => { endRef.current?.scrollIntoView({ block: "end" }); }, [messages]);

  const composer = (
    <Composer busy={busy} onSend={onSend} onUpload={onUpload} uploadMsg={uploadMsg} onDismiss={onDismissUpload} />
  );

  // Empty chat: greeting and input in the middle
  if (messages.length === 0) {
    return (
      <div className="feed">
        <div className="home">
          <h1>What are you studying today?</h1>
          <div className="cbox">
            {composer}
            <div className="ideas">
              {IDEAS.map((t) => <button key={t} onClick={() => onSend(t)}>{t}</button>)}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="feed">
        <div className="col">
          {messages.map((m, i) => <Message key={i} msg={m} />)}
          <div ref={endRef} />
        </div>
      </div>
      <div className="comp">
        <div className="cbox">
          {composer}
          <div className="note">Pustak AI can make mistakes. Check important details against the source page.</div>
        </div>
      </div>
    </>
  );
}
