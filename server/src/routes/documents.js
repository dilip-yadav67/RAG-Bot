import { Router } from "express";
import multer from "multer";
import { config } from "../config.js";
import { Chunk, Doc } from "../models.js";
import { embed, embedderName } from "../services/embeddings.js";
import { extractPages, splitText } from "../services/ingest.js";

const router = Router();
const upload = multer({
  storage: multer.memoryStorage(), // kept in RAM only; we extract the text and discard the file
  limits: { fileSize: config.maxUploadMb * 1024 * 1024 },
});

router.get("/", async (req, res) => {
  res.json(await Doc.find({ user: req.userId }).sort({ createdAt: -1 }).lean());
});

router.post("/", upload.single("file"), async (req, res) => {
  const file = req.file;
  if (!file || !file.originalname.toLowerCase().endsWith(".pdf")) {
    return res.status(400).json({ error: "Only PDF files are supported for now." });
  }

  // No key yet? Say so right away, before doing any heavy work
  if (embedderName() === "gemini" && !config.geminiKey) {
    return res.status(503).json({
      error: "API key missing. Please add GEMINI_API_KEY in the server settings to enable PDF upload.",
    });
  }

  const { pages, totalPages } = await extractPages(file.buffer);
  const pieces = pages.flatMap(({ page, text }) =>
    splitText(text, config.chunkSize, config.chunkOverlap).map((t) => ({ page, text: t }))
  );
  if (!pieces.length) {
    return res.status(422).json({ error: "No text found in this PDF. It may be a scanned PDF (OCR needed)." });
  }

  // Embed first: if this fails, the old copy of the file (if any) is left untouched
  let vectors;
  try {
    vectors = await embed(pieces.map((p) => p.text));
  } catch (err) {
    if (err.code === "NO_EMBED_KEY") {
      return res.status(503).json({ error: "API key missing. Please add GEMINI_API_KEY in the server settings." });
    }
    console.error(err);
    return res.status(502).json({ error: `Could not process the PDF (${err.message}). Check your GEMINI_API_KEY.` });
  }

  // If the same file is uploaded again, remove the old copy first to avoid duplicates
  const old = await Doc.findOne({ user: req.userId, name: file.originalname });
  if (old) {
    await Chunk.deleteMany({ doc: old._id });
    await old.deleteOne();
  }

  const doc = await Doc.create({
    user: req.userId,
    name: file.originalname,
    pages: totalPages,
    chunks: pieces.length,
  });
  const embedder = embedderName();
  await Chunk.insertMany(
    pieces.map((p, i) => ({
      user: req.userId,
      doc: doc._id,
      file: doc.name,
      page: p.page,
      text: p.text,
      embedder,
      embedding: vectors[i],
    }))
  );
  res.status(201).json(doc);
});

router.delete("/:id", async (req, res) => {
  const doc = await Doc.findOneAndDelete({ _id: req.params.id, user: req.userId });
  if (!doc) return res.status(404).json({ error: "Document not found." });
  await Chunk.deleteMany({ doc: doc._id });
  res.json({ ok: true });
});

export default router;
