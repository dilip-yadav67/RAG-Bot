import { useEffect, useState } from "react";
import { api, streamAnswer } from "./api";
import Chat from "./Chat";
import Icon, { ICONS } from "./Icon";
import Login from "./Login";
import Sidebar from "./Sidebar";
import { THEMES, applyTheme, getTheme } from "./theme";

const MOBILE_QUERY = "(max-width: 760px)";

// Screen size ke hisab se true/false deta hai aur resize/rotate par khud update hota hai
function useIsMobile() {
  const [mobile, setMobile] = useState(() => window.matchMedia(MOBILE_QUERY).matches);
  useEffect(() => {
    const mq = window.matchMedia(MOBILE_QUERY);
    const onChange = (e) => setMobile(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);
  return mobile;
}

export default function App() {
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(true);
  const isMobile = useIsMobile();
  const [sidebarOpen, setSidebarOpen] = useState(!window.matchMedia(MOBILE_QUERY).matches);

  const [chats, setChats] = useState([]);
  const [docs, setDocs] = useState([]);
  const [activeId, setActiveId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [busy, setBusy] = useState(false);
  const [uploadMsg, setUploadMsg] = useState("");
  const [theme, setTheme] = useState(getTheme());

  // Phone <-> desktop switch (rotate / resize): phone par sidebar band, desktop par khuli
  useEffect(() => { setSidebarOpen(!isMobile); }, [isMobile]);

  // On page load: if the saved token is still valid, go straight in
  useEffect(() => {
    if (!localStorage.getItem("token")) return setChecking(false);
    api.me()
      .then((d) => setUser(d.user))
      .catch(() => localStorage.removeItem("token"))
      .finally(() => setChecking(false));
  }, []);

  const loadChats = () => api.chats().then(setChats).catch(() => {});
  const loadDocs = () => api.docs().then(setDocs).catch(() => {});

  useEffect(() => {
    if (user) { loadChats(); loadDocs(); }
  }, [user]);

  function logout() {
    localStorage.removeItem("token");
    setUser(null); setChats([]); setDocs([]); setMessages([]); setActiveId(null);
  }

  function newChat() {
    setActiveId(null);
    setMessages([]);
    if (isMobile) setSidebarOpen(false);
  }

  async function selectChat(id) {
    const chat = await api.chat(id);
    setActiveId(id);
    setMessages(chat.messages);
    if (isMobile) setSidebarOpen(false);
  }

  async function deleteChat(id) {
    await api.deleteChat(id);
    if (id === activeId) newChat();
    loadChats();
  }

  async function deleteDoc(doc) {
    if (!confirm(`Delete ${doc.name}?`)) return;
    await api.deleteDoc(doc._id);
    loadDocs();
  }

  async function upload(file) {
    setUploadMsg(`Uploading ${file.name}... (the first upload takes a bit longer)`);
    try {
      const doc = await api.upload(file);
      setUploadMsg(`${doc.name} is ready (${doc.chunks} chunks)`);
      loadDocs();
    } catch (err) {
      setUploadMsg(`Error: ${err.message}`);
    }
  }

  async function send(question) {
    if (busy) return;
    setBusy(true);

    // Helper to update the last message (the assistant's answer)
    const patchLast = (fn) =>
      setMessages((all) => {
        const copy = [...all];
        copy[copy.length - 1] = fn(copy[copy.length - 1]);
        return copy;
      });

    let placeholderAdded = false;
    try {
      let id = activeId;
      if (!id) {
        id = (await api.createChat())._id;
        setActiveId(id);
      }
      setMessages((all) => [...all, { role: "user", content: question }, { role: "assistant", content: "", sources: [], streaming: true }]);
      placeholderAdded = true;

      await streamAnswer(id, question, {
        onSources: (sources) => patchLast((m) => ({ ...m, sources })),
        onToken: (text) => patchLast((m) => ({ ...m, content: m.content + text })),
        onError: (msg) => patchLast((m) => ({ ...m, content: m.content + "\n\n" + msg })),
      });
      patchLast((m) => ({ ...m, streaming: false }));
      loadChats(); // the chat title has been updated by now
    } catch (err) {
      if (placeholderAdded) patchLast((m) => ({ ...m, content: err.message, streaming: false }));
      else setMessages((all) => [...all, { role: "assistant", content: err.message }]);
    } finally {
      setBusy(false);
    }
  }

  // Day / Night / Colored mode (saved in the browser)
  // Button click par agla theme (Day -> Night -> Colored -> Day)
  function changeTheme() {
    const i = THEMES.findIndex((t) => t.id === theme);
    const next = THEMES[(i + 1) % THEMES.length].id;
    applyTheme(next);
    setTheme(next);
  }

  if (checking) return null;
  if (!user) return <Login onAuth={setUser} />;

  return (
    <div className="app">
      <Sidebar
        open={sidebarOpen} user={user} chats={chats} activeId={activeId} docs={docs}
        onNew={newChat} onSelect={selectChat} onDeleteChat={deleteChat} onDeleteDoc={deleteDoc}
        theme={theme} onTheme={changeTheme} onLogout={logout}
      />
      {isMobile && sidebarOpen && <div className="scrim" onClick={() => setSidebarOpen(false)} />}
      <div className="main">
        <div className="bar">
          <button className="ib" onClick={() => setSidebarOpen(!sidebarOpen)} aria-label="Toggle sidebar">
            <Icon d={ICONS.panel} size={20} />
          </button>
          <button className="model">Pustak AI <small>Notes mode</small></button>
        </div>
        <Chat
          messages={messages} busy={busy} onSend={send} onUpload={upload}
          uploadMsg={uploadMsg} onDismissUpload={() => setUploadMsg("")}
        />
      </div>
    </div>
  );
}
