# InsightRAG - Document Intelligence Chat

This is a document chat application I built for my internship assignment. You can upload PDFs or text files and ask questions about them. The app uses RAG (Retrieval Augmented Generation) to give you accurate answers with sources.

## What it does

Upload a document and start asking questions. The app will:
- Find relevant parts of your document
- Generate answers based only on what's actually in the file
- Show you exactly where it got the information from
- Stream responses in real-time
- Let you have multi-turn conversations
- Handle multiple documents

If your question isn't covered in the document, it'll tell you instead of making stuff up.

## Tech Stack

**Frontend:**
- React with Vite
- Axios for API calls
- Custom CSS (no frameworks)

**Backend:**
- Node.js + Express
- MongoDB Atlas for storage
- Multer for file uploads
- pdf-parse for extracting text from PDFs

**AI:**
- Google Gemini 2.0 Flash for answering questions
- Gemini embedding-001 for creating embeddings
- MongoDB Atlas Vector Search (with cosine similarity fallback)

## How it works

The RAG pipeline is pretty straightforward:

1. **Upload**: User uploads a PDF or text file
2. **Extract**: Pull out all the text
3. **Chunk**: Split text into ~500 character chunks with 100 char overlap (sentence-aware so we don't cut sentences in half)
4. **Embed**: Convert each chunk to a 768-dimension vector using Gemini
5. **Store**: Save chunks and embeddings to MongoDB
6. **Query**: When user asks a question, convert it to a vector too
7. **Search**: Find top 5 most similar chunks using vector search
8. **Generate**: Send those chunks to Gemini with the question and stream back the answer

## Running locally

You'll need Node.js, a MongoDB Atlas account (free tier works), and a Gemini API key (also free).

**Backend setup:**
```bash
cd server
npm install
```

Create a `.env` file in the server folder:
```
MONGODB_URI=your_mongodb_atlas_connection_string
GEMINI_API_KEY=your_gemini_api_key
PORT=5000
CLIENT_URL=http://localhost:5173
```

```bash
npm run dev
```

**Frontend setup:**
```bash
cd client
npm install
npm run dev
```

Open http://localhost:5173 in your browser.

## Features implemented

All core requirements:
- ✅ Document upload (PDF/text, up to 10MB)
- ✅ Text extraction and chunking
- ✅ Embeddings with MongoDB storage
- ✅ RAG-based Q&A
- ✅ Clean responsive UI

All bonus features:
- ✅ Citations with source highlighting
- ✅ Streaming responses
- ✅ Chat history and follow-up questions
- ✅ Graceful "not found" fallbacks
- ✅ Multiple document support

## What could be better

Given more time I'd add:
- User authentication to save documents permanently
- Better PDF parsing for tables and complex layouts
- Hybrid search (combining vector + keyword matching)
- A reranker model to improve chunk selection
- Actual file cleanup when documents are deleted

## Live Demo

[Live URL will be added after deployment]

Built by Rishabh Khanna for the InsightRAG internship assignment.
