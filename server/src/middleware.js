import jwt from "jsonwebtoken";
import { config } from "./config.js";

// Runs before every protected route: verifies the token and sets req.userId
export function requireAuth(req, res, next) {
  const token = (req.headers.authorization || "").replace("Bearer ", "");
  try {
    req.userId = jwt.verify(token, config.jwtSecret).id;
    next();
  } catch {
    res.status(401).json({ error: "Please log in first." });
  }
}

export function errorHandler(err, req, res, next) {
  if (err.code === "LIMIT_FILE_SIZE") {
    return res.status(413).json({ error: `The file is larger than ${config.maxUploadMb} MB.` });
  }
  if (err.name === "CastError") return res.status(404).json({ error: "Not found." });
  console.error(err);
  res.status(500).json({ error: "Something went wrong on the server." });
}
