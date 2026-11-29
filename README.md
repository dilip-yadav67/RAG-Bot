# Pustak AI (MERN): Chat with your notes

Apne PDF notes upload karo aur unse sawaal pucho. Har jawab ke saath source file aur page number milta hai.
Login ke saath, har user ke documents aur chats alag rehte hain.

## Tech stack
| Layer | Tool |
|---|---|
| Frontend | React 18 + Vite (ChatGPT-style UI, streaming) |
| Backend | Node.js + Express 5 |
| Database | MongoDB + Mongoose (users, documents, chunks + vectors, chats) |
| Auth | JWT + bcrypt |
| Embeddings | `@huggingface/transformers` (local multilingual model, Hindi support, koi API key nahi) |
| LLM | Claude (Anthropic API), Server-Sent Events se streaming |
| PDF | `pdfjs-dist` (page-wise text, taaki page number cite ho sake) |

## Kaise kaam karta hai
1. **Upload**: PDF page-wise padha jaata hai, 800 character ke chunks mein toda jaata hai (100 overlap).
2. **Embed + store**: Har chunk ka vector (384 numbers) MongoDB mein user aur page ke saath save hota hai.
3. **Retrieve**: Sawaal ka vector banta hai, user ke chunks se cosine similarity nikalke top 4 chune jaate hain.
4. **Generate**: Chunks + sawaal + pichli chat Claude ko jaate hain, jawab token-by-token stream hota hai.
5. **Cite**: Jawab ke saath sources save hote hain, UI mein "N sources" mein dikhte hain.

## Setup
**Chahiye**: Node.js 20+, MongoDB (local ya free Atlas cluster), Anthropic API key.

```bash
npm run install:all                  # root + server + client, teeno ke packages
cp server/.env.example server/.env   # phir .env mein MONGO_URI, JWT_SECRET, ANTHROPIC_API_KEY bharo
npm run dev                          # server :5000 + client :5173 ek saath
```
Browser mein kholo: http://localhost:5173

Pehli baar upload pe embedding model download hoga (~120 MB), isliye wo upload slow lagega.

**Production**: `npm run build` ke baad `npm start`. Express khud `client/dist` serve karta hai (http://localhost:5000).

## Folder structure
```
pustak-mern/
├── server/src/
│   ├── index.js            # app setup, routes jodna, MongoDB connect
│   ├── config.js           # settings (.env se)
│   ├── models.js           # User, Doc, Chunk, Chat
│   ├── middleware.js       # JWT check, error handler
│   ├── routes/             # auth.js, documents.js, chats.js
│   └── services/           # ingest.js (PDF+chunking), embeddings.js, rag.js (retrieve + Claude)
└── client/src/
    ├── App.jsx             # state aur logic
    ├── Login.jsx, Sidebar.jsx, Chat.jsx, Message.jsx, Composer.jsx
    ├── api.js              # backend calls + SSE reader
    └── markdown.js, Icon.jsx, styles.css
```

## API
| Method | Route | Kaam |
|---|---|---|
| POST | `/api/auth/register`, `/api/auth/login` | Account / login, JWT milta hai |
| GET | `/api/auth/me` | Token se current user |
| GET / POST / DELETE | `/api/documents` | PDF list, upload (index), delete |
| GET / POST / DELETE | `/api/chats` | Chats ki list, nayi chat, delete |
| POST | `/api/chats/:id/messages` | Sawaal bhejo, SSE stream mein jawab lo |

## Limitations (aur interview mein kya bolna hai)
- **Similarity search Node mein hoti hai** (user ke saare chunks load karke). Chhote notes ke liye theek hai.
  Zyada data ke liye **MongoDB Atlas Vector Search** (`$vectorSearch`) lagao, ek index banao aur `retrieve()` ko aggregation se badal do. Baaki code same rahega.
- Scanned (image wale) PDFs mein text nahi hota, OCR abhi nahi hai.
- JWT localStorage mein hai. Production mein httpOnly cookie behtar hai.
- Follow-up questions ("aur isme?") ko standalone question mein rewrite nahi kiya gaya.

## Aage add kar sakte ho
Atlas Vector Search, hybrid search (BM25 + vector), reranking, RAGAS evaluation, DOCX/TXT support, rate limiting, Docker + deploy (Render / Railway + Atlas).
