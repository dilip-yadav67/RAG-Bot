// Talks to the language models. Claude and Gemini are both supported:
// the app works as long as at least ONE of the two API keys is set.
import { config } from "../config.js";

const SYSTEM_PROMPT = `You are Pustak AI, a study assistant that answers using the student's own notes.

Rules:
- Answer only from the provided context. Do not add facts of your own.
- After each statement taken from the context, add its source number like [1], [2].
- If the context does not contain the answer, say exactly: "I couldn't find this in your notes."
- Reply in the same language the user writes in (English by default).
- Keep answers short and clear. Use lists only when they help.`;

let anthropicClient; // created lazily, so a Gemini-only setup never needs the Claude SDK

async function* streamClaude(messages) {
  if (!anthropicClient) {
    const { default: Anthropic } = await import("@anthropic-ai/sdk");
    anthropicClient = new Anthropic({ apiKey: config.anthropicKey });
  }
  const stream = anthropicClient.messages.stream({
    model: config.claudeModel,
    max_tokens: 1000,
    system: SYSTEM_PROMPT,
    messages,
  });
  for await (const event of stream) {
    if (event.type === "content_block_delta" && event.delta.type === "text_delta") {
      yield event.delta.text;
    }
  }
}

// Gemini over plain REST + Server-Sent Events, so no extra npm package is needed
async function* streamGemini(messages) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${config.geminiModel}:streamGenerateContent?alt=sse`;
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-goog-api-key": config.geminiKey },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
      // Gemini calls the assistant role "model"
      contents: messages.map((m) => ({
        role: m.role === "assistant" ? "model" : "user",
        parts: [{ text: m.content }],
      })),
      generationConfig: { maxOutputTokens: 1000 },
    }),
  });
  if (!res.ok) throw new Error(`Gemini request failed (${res.status})`);

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split("\n");
    buffer = lines.pop(); // keep the unfinished last line for the next chunk
    for (const line of lines) {
      if (!line.startsWith("data:")) continue;
      const data = JSON.parse(line.slice(5));
      for (const part of data.candidates?.[0]?.content?.parts ?? []) {
        if (part.text) yield part.text;
      }
    }
  }
}

const providers = {
  claude: { key: () => config.anthropicKey, stream: streamClaude },
  gemini: { key: () => config.geminiKey, stream: streamGemini },
};

// Providers that have a key, preferred one first
export function availableProviders() {
  const order = config.llmProvider === "gemini" ? ["gemini", "claude"] : ["claude", "gemini"];
  return order.filter((name) => providers[name].key());
}

// Streams the answer. If the first provider fails before sending any text
// (bad key, quota, outage), the next available provider is tried automatically.
export async function* generate(messages) {
  const names = availableProviders();
  if (!names.length) {
    // The server can run without keys; the error only shows up when someone asks a question
    const err = new Error("No API key configured");
    err.code = "NO_API_KEY";
    throw err;
  }

  let lastError;
  for (const name of names) {
    let started = false;
    try {
      for await (const text of providers[name].stream(messages)) {
        started = true;
        yield text;
      }
      if (started) return;
      throw new Error("empty response");
    } catch (err) {
      console.error(`[llm] ${name} failed: ${err.message}`);
      lastError = err;
      if (started) throw err; // part of the answer is already on screen, can't switch now
    }
  }
  throw lastError;
}
