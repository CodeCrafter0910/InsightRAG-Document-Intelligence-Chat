# InsightRAG - Chat with Your Documents

A document intelligence application built for my internship assignment. Upload any PDF or text file and ask questions about it naturally. The system finds the relevant information and gives you answers with proper source citations.

## What it does

Pretty simple - upload your document and start chatting with it. The system:
- Searches through your document to find relevant sections
- Generates answers using only the actual content from your file
- Shows you where each piece of information came from
- Displays responses in real-time as they generate
- Remembers your conversation so you can ask follow-up questions
- Lets you work with multiple documents at once

If the document doesn't contain the answer to your question, it will honestly tell you rather than hallucinating information.

## Tech Stack

**Frontend:**
- React with Vite for fast development
- Axios for API communication
- Custom CSS (built my own dark theme without any frameworks)

**Backend:**
- Node.js and Express
- MongoDB Atlas with vector search capability
- Multer for handling file uploads
- pdf-parse for extracting text from PDFs

**Machine Learning:**
- Google Gemini 2.0 Flash for answer generation
- Gemini embedding-001 for converting text to vectors
- MongoDB Atlas Vector Search with cosine similarity fallback

I picked Gemini because it has a decent free tier and the API is straightforward to use. MongoDB Atlas made sense since it has built-in vector search support.

## How the RAG system works

When you upload a document, here's what happens behind the scenes:

1. **Text Extraction** - First I pull out all the text from your PDF or text file
2. **Chunking** - The text gets split into smaller pieces (around 500 characters each). I made sure to split at sentence boundaries so nothing gets cut off awkwardly. Each chunk overlaps with the next one by about 100 characters to maintain context
3. **Embedding** - Each chunk gets converted into a vector (basically a list of 768 numbers that represents the meaning of the text) using Google's Gemini embedding model
4. **Storage** - Both the original text chunks and their vector representations get saved to MongoDB
5. **Query Processing** - When you ask a question, your question also gets turned into a vector
6. **Semantic Search** - The system finds the 5 chunks whose vectors are most similar to your question's vector (using either MongoDB's vector search or cosine similarity calculation)
7. **Answer Generation** - Those 5 chunks get sent to Gemini along with your question, and it generates an answer based only on that context

The key insight is that similar meanings produce similar vectors, so we can find relevant information even if the exact words don't match.

## Running this locally

You'll need Node.js installed, a MongoDB Atlas account (free tier works fine), and a Gemini API key (also free from Google AI Studio).

**Setting up the backend:**
```bash
cd server
npm install
```

Create a `.env` file inside the server folder with these values:
```
MONGODB_URI=your_mongodb_atlas_connection_string
GEMINI_API_KEY=your_gemini_api_key
PORT=5000
CLIENT_URL=http://localhost:5173
```

Start the server:
```bash
npm run dev
```

**Setting up the frontend:**
```bash
cd client
npm install
npm run dev
```

Visit http://localhost:5173 and you should be good to go.

## What's included

Core functionality:
- ✅ Upload documents (PDF or plain text, max 10MB)
- ✅ Extract and process text
- ✅ Generate embeddings and store in MongoDB
- ✅ RAG-based question answering
- ✅ Responsive web interface

Bonus features:
- ✅ Source citations (you can see exactly which parts of the document were used)
- ✅ Streaming responses (answers appear gradually instead of all at once)
- ✅ Conversation history (ask follow-up questions and it remembers context)
- ✅ Smart fallbacks (tells you when it can't find relevant info instead of guessing)
- ✅ Multiple documents (upload several files and switch between them)

## Things I would improve with more time

- **User accounts** - Right now everything is temporary. Adding authentication would let users save their documents and chat history permanently
- **Better PDF handling** - The current parser works fine for simple PDFs but struggles with tables, multi-column layouts, and images. Something like unstructured.io would handle those better
- **Hybrid search** - Combining vector search with traditional keyword search (BM25) would make it better at finding specific names, numbers, and exact phrases
- **Reranking** - After getting the initial results, pass them through a reranking model to pick the absolute best chunks before sending to the LLM
- **File cleanup** - When someone deletes a document, actually remove the uploaded file from the server to save disk space

## Live Demo

[Deployment link will be added here]

---

Built by **Rishabh Khanna** for the InsightRAG internship assignment.
