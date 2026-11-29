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

app.use("/api/auth", authRoutes);
app.use("/api/documents", requireAuth, documentRoutes);
app.use("/api/chats", requireAuth, chatRoutes);

// Production mein: built React app isi server se serve hota hai
const dist = path.join(path.dirname(fileURLToPath(import.meta.url)), "../../client/dist");
if (fs.existsSync(dist)) {
  app.use(express.static(dist));
  app.use((req, res) => res.sendFile(path.join(dist, "index.html")));
}

app.use(errorHandler);

await mongoose.connect(config.mongoUri);
console.log("MongoDB connected");
app.listen(config.port, () => console.log(`Server: http://localhost:${config.port}`));
