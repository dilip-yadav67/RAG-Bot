import jwt from "jsonwebtoken";
import { config } from "./config.js";

// Har protected route se pehle chalta hai: token check karke req.userId set karta hai
export function requireAuth(req, res, next) {
  const token = (req.headers.authorization || "").replace("Bearer ", "");
  try {
    req.userId = jwt.verify(token, config.jwtSecret).id;
    next();
  } catch {
    res.status(401).json({ error: "Login karo pehle." });
  }
}

export function errorHandler(err, req, res, next) {
  if (err.code === "LIMIT_FILE_SIZE") {
    return res.status(413).json({ error: `File ${config.maxUploadMb} MB se badi hai.` });
  }
  if (err.name === "CastError") return res.status(404).json({ error: "Nahi mila." });
  console.error(err);
  res.status(500).json({ error: "Server mein kuch gadbad ho gayi." });
}
