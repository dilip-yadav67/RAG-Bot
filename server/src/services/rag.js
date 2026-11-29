// Retrieval: find the most relevant chunks, then hand them to the LLM layer
import { config } from "../config.js";
import { Chunk } from "../models.js";
import { embed, embedderName } from "./embeddings.js";
import { generate } from "./llm.js";

// Vectors are normalized, so the dot product is the cosine similarity
const dot = (a, b) => a.reduce((sum, x, i) => sum + x * b[i], 0);

export async function retrieve(userId, question) {
  const [queryVec] = await embed([question]);

  // Only compare against chunks made by the same embedder (old chunks have no label = "local")
  const embedder = embedderName();
  const filter =
    embedder === "local"
      ? { user: userId, $or: [{ embedder: "local" }, { embedder: { $exists: false } }] }
      : { user: userId, embedder };

  const chunks = await Chunk.find(filter).select("+embedding file page text").lean();

  return chunks
    .map((c) => ({ file: c.file, page: c.page, text: c.text, score: dot(queryVec, c.embedding) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, config.topK)
    .map((c, i) => ({ n: i + 1, file: c.file, page: c.page, text: c.text.trim() }));
}

const buildContext = (sources) =>
  sources.map((s) => `[${s.n}] (${s.file}, page ${s.page})\n${s.text}`).join("\n\n");

export async function* streamAnswer(sources, question, history) {
  const messages = [
    ...history.slice(-config.historyTurns),
    { role: "user", content: `Context:\n${buildContext(sources)}\n\nQuestion: ${question}` },
  ];
  yield* generate(messages);
}
