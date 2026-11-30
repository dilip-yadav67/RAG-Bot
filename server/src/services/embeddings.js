// Turns text into vectors. Two options:
//  - "gemini": Google's embedding API. Uses almost no memory on your server (default, recommended for Render).
//  - "local":  a model that runs inside this server. Needs ~400 MB+ of RAM. Only used if you set EMBEDDINGS=local.
// Without a Gemini key the server still runs fine; PDF upload and search just ask for the key.
// Each chunk remembers which embedder made it, so vectors from different models are never compared.
import { config } from "../config.js";

export const embedderName = () => (config.embeddings === "local" ? "local" : "gemini");

const normalize = (v) => {
  const length = Math.hypot(...v) || 1;
  return v.map((x) => x / length);
};

async function postWithRetry(url, body) {
  for (let attempt = 1; ; attempt++) {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": config.geminiKey },
      body: JSON.stringify(body),
    });
    if (res.ok) return res.json();
    // Rate limit or temporary Google error: wait a little and try again
    if ((res.status === 429 || res.status >= 500) && attempt < 4) {
      await new Promise((resolve) => setTimeout(resolve, 1500 * attempt));
      continue;
    }
    throw new Error(`Gemini embeddings failed (${res.status})`);
  }
}

async function embedGemini(texts) {
  if (!config.geminiKey) {
    const err = new Error("GEMINI_API_KEY is not set");
    err.code = "NO_EMBED_KEY"; // routes turn this into a friendly "add your API key" message
    throw err;
  }
  const model = `models/${config.geminiEmbedModel}`;
  const url = `https://generativelanguage.googleapis.com/v1beta/${model}:batchEmbedContents`;
  const vectors = [];
  for (let i = 0; i < texts.length; i += 20) {
    const batch = texts.slice(i, i + 20); // small batches keep memory low
    const data = await postWithRetry(url, {
      requests: batch.map((text) => ({ model, content: { parts: [{ text }] } })),
    });
    // Keep the first N numbers and re-normalize: smaller vectors, less memory, still accurate
    for (const e of data.embeddings) vectors.push(normalize(e.values.slice(0, config.embedDims)));
  }
  return vectors;
}

let extractorPromise; // the local model is only loaded if it is actually used

async function embedLocal(texts) {
  if (!extractorPromise) {
    const { pipeline } = await import("@huggingface/transformers");
    extractorPromise = pipeline("feature-extraction", config.embedModel);
  }
  const extractor = await extractorPromise;
  const vectors = [];
  for (let i = 0; i < texts.length; i += 8) {
    const output = await extractor(texts.slice(i, i + 8), { pooling: "mean", normalize: true });
    vectors.push(...output.tolist());
  }
  return vectors;
}

export const embed = (texts) => (embedderName() === "gemini" ? embedGemini(texts) : embedLocal(texts));
