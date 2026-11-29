// All settings in one place. Override anything in server/.env (or in Render's Environment tab).
import "dotenv/config";

export const config = {
  port: process.env.PORT || 5000,
  mongoUri: process.env.MONGO_URI || "mongodb://127.0.0.1:27017/pustak",
  jwtSecret: process.env.JWT_SECRET,

  // LLM providers: optional at startup, you can add a key later
  anthropicKey: process.env.ANTHROPIC_API_KEY || "",
  geminiKey: process.env.GEMINI_API_KEY || "",
  llmProvider: (process.env.LLM_PROVIDER || "claude").toLowerCase(),
  claudeModel: process.env.CLAUDE_MODEL || "claude-sonnet-5-5",
  geminiModel: process.env.GEMINI_MODEL || "gemini-3.5-flash",

  // Embeddings: "gemini" (light on memory, recommended) or "local" (needs 400 MB+ RAM).
  // Leave EMBEDDINGS empty to pick automatically: Gemini if a key exists, otherwise local.
  embeddings: (process.env.EMBEDDINGS || "").toLowerCase(),
  geminiEmbedModel: process.env.GEMINI_EMBED_MODEL || "gemini-embedding-001",
  embedDims: 768,
  embedModel: "Xenova/paraphrase-multilingual-MiniLM-L12-v2", // only used for "local"

  chunkSize: 800,
  chunkOverlap: 100,
  topK: 4,
  maxUploadMb: 10,
  historyTurns: 6,
};

if (!config.jwtSecret) {
  throw new Error("JWT_SECRET is not set. Add it to server/.env or to the Environment tab on Render.");
}
if (!config.anthropicKey && !config.geminiKey) {
  // Not fatal: the app starts, login works, only answering waits for a key
  console.warn("[config] No LLM API key set yet. Add GEMINI_API_KEY or ANTHROPIC_API_KEY to enable answers.");
}
if (!config.geminiKey && config.embeddings !== "gemini") {
  console.warn("[config] No GEMINI_API_KEY: embeddings will run locally and need 400 MB+ of RAM (too much for Render free).");
}
