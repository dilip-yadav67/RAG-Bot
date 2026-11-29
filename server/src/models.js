import mongoose from "mongoose";

const { Schema, model } = mongoose;
const userRef = { type: Schema.Types.ObjectId, ref: "User", required: true, index: true };

export const User = model(
  "User",
  new Schema(
    {
      name: { type: String, required: true, trim: true },
      email: { type: String, required: true, unique: true, lowercase: true, trim: true },
      password: { type: String, required: true }, // bcrypt hash, plain text kabhi nahi
    },
    { timestamps: true }
  )
);

// Ek uploaded PDF
export const Doc = model(
  "Doc",
  new Schema({ user: userRef, name: String, pages: Number, chunks: Number }, { timestamps: true })
);

// PDF ka ek tukda + uska embedding vector
export const Chunk = model(
  "Chunk",
  new Schema({
    user: userRef,
    doc: { type: Schema.Types.ObjectId, ref: "Doc", index: true },
    file: String,
    page: Number,
    text: String,
    embedding: { type: [Number], select: false }, // list queries mein bhaari vector na aaye
  })
);

export const Chat = model(
  "Chat",
  new Schema(
    {
      user: userRef,
      title: { type: String, default: "New chat" },
      messages: [
        {
          role: { type: String, enum: ["user", "assistant"] },
          content: String,
          sources: [{ _id: false, n: Number, file: String, page: Number, text: String }],
        },
      ],
    },
    { timestamps: true }
  )
);
