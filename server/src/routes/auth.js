import bcrypt from "bcryptjs";
import { Router } from "express";
import jwt from "jsonwebtoken";
import { config } from "../config.js";
import { requireAuth } from "../middleware.js";
import { User } from "../models.js";

const router = Router();
const signToken = (user) => jwt.sign({ id: user._id }, config.jwtSecret, { expiresIn: "7d" });
const publicUser = (u) => ({ id: u._id, name: u.name, email: u.email });

router.post("/register", async (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password || password.length < 6) {
    return res.status(400).json({ error: "Please provide a name, an email and a password of at least 6 characters." });
  }
  if (await User.findOne({ email })) {
    return res.status(409).json({ error: "An account with this email already exists." });
  }
  const user = await User.create({ name, email, password: await bcrypt.hash(password, 10) });
  res.status(201).json({ token: signToken(user), user: publicUser(user) });
});

router.post("/login", async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email });
  // Same message for both mistakes, so nobody can tell whether an email is registered
  if (!user || !(await bcrypt.compare(password || "", user.password))) {
    return res.status(401).json({ error: "Incorrect email or password." });
  }
  res.json({ token: signToken(user), user: publicUser(user) });
});

router.get("/me", requireAuth, async (req, res) => {
  const user = await User.findById(req.userId);
  if (!user) return res.status(401).json({ error: "User not found." });
  res.json({ user: publicUser(user) });
});

export default router;
