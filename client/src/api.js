// All the functions that talk to the backend
const getToken = () => localStorage.getItem("token");

async function request(path, { method = "GET", body } = {}) {
  const isForm = body instanceof FormData;
  const res = await fetch(`/api${path}`, {
    method,
    headers: {
      ...(body && !isForm ? { "Content-Type": "application/json" } : {}),
      ...(getToken() ? { Authorization: `Bearer ${getToken()}` } : {}),
    },
    body: body ? (isForm ? body : JSON.stringify(body)) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
  return data;
}

export const api = {
  register: (body) => request("/auth/register", { method: "POST", body }),
  login: (body) => request("/auth/login", { method: "POST", body }),
  me: () => request("/auth/me"),
  docs: () => request("/documents"),
  deleteDoc: (id) => request(`/documents/${id}`, { method: "DELETE" }),
  upload: (file) => {
    const form = new FormData();
    form.append("file", file);
    return request("/documents", { method: "POST", body: form });
  },
  chats: () => request("/chats"),
  chat: (id) => request(`/chats/${id}`),
  createChat: () => request("/chats", { method: "POST" }),
  deleteChat: (id) => request(`/chats/${id}`, { method: "DELETE" }),
};

// The answer arrives as Server-Sent Events: sources first, then tokens, then done
export async function streamAnswer(chatId, question, { onSources, onToken, onError }) {
  const res = await fetch(`/api/chats/${chatId}/messages`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${getToken()}` },
    body: JSON.stringify({ question }),
  });
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.error || `Server error ${res.status}`);
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const events = buffer.split("\n\n");
    buffer = events.pop(); // keep the unfinished last event for the next round
    for (const raw of events) {
      const match = raw.match(/^event: (\w+)\ndata: (.*)$/s);
      if (!match) continue;
      const data = JSON.parse(match[2]);
      if (match[1] === "sources") onSources(data);
      else if (match[1] === "token") onToken(data);
      else if (match[1] === "error") onError(data);
    }
  }
}
