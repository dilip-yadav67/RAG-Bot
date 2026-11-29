import express from "express";
import fs from "node:fs";
import mongoose from "mongoose";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { config } from "./config.js";
import { errorHandler, requireAuth } from "./middleware.js";
import authRoutes from "./routes/auth.js";
import chatRoutes from "./routes/chats.js";
import documentRoutes from "./routes/documents.js";

const app = express();
app.use(express.json());

// CORS: lets a frontend hosted elsewhere (e.g. Vercel) call this API.
// Set CLIENT_URL on Render; use commas for more than one URL.
const allowedOrigins = (process.env.CLIENT_URL || "")
  .split(",")
  .map((url) => url.trim().replace(/\/$/, ""))
  .filter(Boolean);

app.use((req, res, next) => {
  const origin = req.headers.origin;
  if (origin && (allowedOrigins.includes(origin) || allowedOrigins.includes("*"))) {
    res.set({
      "Access-Control-Allow-Origin": origin,
      "Access-Control-Allow-Headers": "Content-Type, Authorization",
      "Access-Control-Allow-Methods": "GET,POST,DELETE,OPTIONS",
      Vary: "Origin",
    });
    if (req.method === "OPTIONS") return res.sendStatus(204); // browser preflight check
  }
  next();
});

app.use("/api/auth", authRoutes);
app.use("/api/documents", requireAuth, documentRoutes);
app.use("/api/chats", requireAuth, chatRoutes);

// In production the built React app is served by this same server
const dist = path.join(path.dirname(fileURLToPath(import.meta.url)), "../../client/dist");
if (fs.existsSync(dist)) {
  app.use(express.static(dist));
  app.use((req, res) => res.sendFile(path.join(dist, "index.html")));
}

app.use(errorHandler);

await mongoose.connect(config.mongoUri);
console.log("MongoDB connected");
app.listen(config.port, () => console.log(`Server: http://localhost:${config.port}`));
