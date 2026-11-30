import { Router } from "express";
import { Chat } from "../models.js";
import { retrieve, streamAnswer } from "../services/rag.js";

const router = Router();
const mine = (req) => ({ _id: req.params.id, user: req.userId });
const snippet = (s) => ({ ...s, text: s.text.slice(0, 260) }); // the UI doesn't need the full chunk

router.get("/", async (req, res) => {
  res.json(await Chat.find({ user: req.userId }).sort({ updatedAt: -1 }).select("title").lean());
});

router.post("/", async (req, res) => {
  res.status(201).json(await Chat.create({ user: req.userId }));
});

router.get("/:id", async (req, res) => {
  const chat = await Chat.findOne(mine(req)).lean();
  if (!chat) return res.status(404).json({ error: "Chat not found." });
  res.json(chat);
});

router.delete("/:id", async (req, res) => {
  await Chat.deleteOne(mine(req));
  res.json({ ok: true });
});

// Send a question; the answer streams back as Server-Sent Events
router.post("/:id/messages", async (req, res) => {
  const question = (req.body.question || "").trim();
  if (!question) return res.status(400).json({ error: "The question is empty." });

  const chat = await Chat.findOne(mine(req));
  if (!chat) return res.status(404).json({ error: "Chat not found." });

  res.set({ "Content-Type": "text/event-stream", "Cache-Control": "no-cache", Connection: "keep-alive" });
  res.flushHeaders();
  const send = (event, data) => res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);

  try {
    const history = chat.messages.map((m) => ({ role: m.role, content: m.content }));
    const sources = await retrieve(req.userId, question);
    let answer = "";

    if (!sources.length) {
      answer = "No documents uploaded yet. Click the + button to add a PDF.";
      send("token", answer);
    } else {
      send("sources", sources.map(snippet));
      for await (const text of streamAnswer(sources, question, history)) {
        answer += text;
        send("token", text);
      }
    }

    chat.messages.push(
      { role: "user", content: question },
      { role: "assistant", content: answer, sources: sources.map(snippet) }
    );
    if (chat.title === "New chat") chat.title = question.slice(0, 40);
    await chat.save();
    send("done", { title: chat.title });
    }  catch (err) {
    if (err.code === "NO_EMBED_KEY" || err.code === "NO_API_KEY") {
      send("error", "API key missing. Please add GEMINI_API_KEY (or ANTHROPIC_API_KEY) in the server settings to get answers.");
    } else {
      console.error(err);
      send("error", "Could not generate an answer. Check your API keys and internet connection, then try again.");
    }
  }
  res.end();
});

export default router;
