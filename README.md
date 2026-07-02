# InsightRAG - Document Intelligence Chat

A document chat application built for my internship assignment. Upload any PDF or text file and ask questions about it. The system finds relevant information and gives you answers with source citations.

## Overview

This project lets you upload documents and have a conversation with them. You ask questions in plain English, and the system searches through your document to find the relevant parts, then generates an answer based only on what's actually in the file. It also shows you exactly where it found each piece of information.

The main idea is that instead of reading through a long document yourself, you can just ask specific questions and get direct answers.

## Tech Stack

Frontend:
- React with Vite
- Axios for API calls
- Custom CSS

Backend:
- Node.js and Express
- MongoDB Atlas for database
- Multer for file uploads
- pdf-parse for PDF text extraction

AI/ML:
- Google Gemini 2.0 Flash for generating answers
- Gemini embedding-001 for creating embeddings
- MongoDB Atlas Vector Search with cosine similarity fallback

I went with Gemini because it has a free tier that's good enough for this project and the API is straightforward. MongoDB Atlas was a natural choice since it has vector search built in.

## How the System Works

When you upload a document, here's what happens:

1. Text Extraction - The system pulls out all the text from your PDF or text file.

2. Chunking - The text gets split into smaller pieces of about 500 characters each. I made sure to split at sentence boundaries so nothing gets cut off in the middle. Each chunk overlaps with the next one by around 100 characters to keep context between chunks.

3. Embedding - Each chunk gets turned into a vector (a list of 768 numbers that represents the meaning of the text) using Google's Gemini embedding model.

4. Storage - Both the text chunks and their vectors get stored in MongoDB.

5. Query - When you ask a question, your question also gets converted into a vector.

6. Search - The system finds the 5 chunks whose vectors are most similar to your question's vector. It uses MongoDB's vector search if available, otherwise it calculates cosine similarity.

7. Answer Generation - Those 5 chunks get sent to Gemini along with your question. Gemini generates an answer using only the information from those chunks.

The key is that similar meanings produce similar vectors, so the system can find relevant information even if the exact words don't match.

## Setup Instructions

You need Node.js installed on your machine, a MongoDB Atlas account (free tier works), and a Gemini API key (get it free from Google AI Studio).

Backend Setup:

```bash
cd server
npm install
```

Create a .env file in the server folder with these variables:

```
MONGODB_URI=your_mongodb_connection_string
GEMINI_API_KEY=your_gemini_api_key
PORT=5000
CLIENT_URL=http://localhost:5173
```

Start the server:

```bash
npm run dev
```

Frontend Setup:

```bash
cd client
npm install
npm run dev
```

Open http://localhost:5173 in your browser.

## Features

Core Features:
- Upload PDF or text files (up to 10MB)
- Automatic text extraction and processing
- Generate embeddings and store in MongoDB
- Answer questions based on document content
- Responsive web interface

Bonus Features:
- Source citations showing which parts of the document were used
- Streaming responses that appear gradually
- Conversation history so you can ask follow-up questions
- Smart handling when the document doesn't contain relevant information
- Support for multiple documents with separate conversations

## What Could Be Better

If I had more time to work on this, here are some improvements I would make:

User Authentication - Right now everything is stored temporarily. Adding login functionality would let users save their documents and conversation history permanently.

Better PDF Parsing - The current parser works fine for simple PDFs but doesn't handle tables, multi-column layouts, or images well. Using something like unstructured.io would fix that.

Hybrid Search - Combining vector search with traditional keyword search would make it better at finding exact phrases, names, and numbers.

Reranking - After getting the initial search results, passing them through a reranking model would help pick the absolute best chunks to send to the LLM.

File Management - When a user deletes a document, the uploaded file should also be removed from the server to save disk space.

## MongoDB Vector Search Setup

To use MongoDB Atlas Vector Search (optional but recommended):

1. Go to your MongoDB Atlas cluster
2. Navigate to the Search tab
3. Create a new search index on the chunks collection
4. Use this configuration:

```json
{
  "mappings": {
    "dynamic": false,
    "fields": {
      "embedding": {
        "type": "knnVector",
        "dimensions": 768,
        "similarity": "cosine"
      },
      "documentId": {
        "type": "objectId"
      }
    }
  }
}
```

If you don't set this up, the system will automatically fall back to calculating cosine similarity in code, which works but is slower.

## Live Demo

Deployment link will be added here after deployment.

## Author

Built by Rishabh Khanna for the InsightRAG internship assignment.

## Repository

https://github.com/CodeCrafter0910/InsightRAG-Document-Intelligence-Chat
