// All settings in one place. Override anything in server/.env.
import "dotenv/config";

export const config = {
  port: process.env.PORT || 5000,
  mongoUri: process.env.MONGO_URI || "mongodb://127.0.0.1:27017/pustak",
  jwtSecret: process.env.JWT_SECRET,

  // LLM providers: at least one key is required
  anthropicKey: process.env.ANTHROPIC_API_KEY || "",
  geminiKey: process.env.GEMINI_API_KEY || "",
  llmProvider: (process.env.LLM_PROVIDER || "claude").toLowerCase(),
  claudeModel: process.env.CLAUDE_MODEL || "claude-sonnet-5-5",
  geminiModel: process.env.GEMINI_MODEL || "gemini-3.5-flash",

  // Multilingual embedding model, so questions in any language can match the notes
  embedModel: "Xenova/paraphrase-multilingual-MiniLM-L12-v2",
  chunkSize: 800,
  chunkOverlap: 100,
  topK: 4,
  maxUploadMb: 20,
  historyTurns: 6,
};

if (!config.jwtSecret) {
  throw new Error("JWT_SECRET is not set. Create server/.env (see .env.example).");
}
if (!config.anthropicKey && !config.geminiKey) {
  throw new Error("Set ANTHROPIC_API_KEY or GEMINI_API_KEY (or both) in server/.env.");
}