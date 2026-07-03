const express = require('express');
const mongoose = require('mongoose');
const router = express.Router();
const Chunk = require('../models/Chunk');
const { getEmbedding } = require('../services/embeddings');
const { generateAnswer, generateAnswerStream } = require('../services/llm');

function cosineSimilarity(a, b) {
  let dotProduct = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < a.length; i++) {
    dotProduct += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }
  return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
}

async function findRelevantChunks(questionEmbedding, documentId) {
  try {
    let results = await Chunk.aggregate([
      {
        $vectorSearch: {
          index: 'vector_index',
          path: 'embedding',
          queryVector: questionEmbedding,
          numCandidates: 100,
          limit: 5,
          filter: { documentId: new mongoose.Types.ObjectId(documentId) }
        }
      },
      {
        $project: {
          content: 1,
          chunkIndex: 1,
          score: { $meta: 'vectorSearchScore' }
        }
      }
    ]);

    if (results.length > 0) {
      return results;
    }
  } catch (error) {
  }

  let allChunks = await Chunk.find({ documentId });
  let scored = allChunks.map(chunk => ({
    _id: chunk._id,
    content: chunk.content,
    chunkIndex: chunk.chunkIndex,
    score: cosineSimilarity(questionEmbedding, chunk.embedding)
  }));

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, 5);
}

router.post('/ask', async (req, res) => {
  try {
    let { question, documentId, history } = req.body;

    if (!question || !documentId) {
      return res.status(400).json({ success: false, error: 'Question and documentId are required' });
    }

    let questionEmbedding = await getEmbedding(question);
    let relevantChunks = await findRelevantChunks(questionEmbedding, documentId);

    if (relevantChunks.length === 0 || relevantChunks[0].score < 0.3) {
      return res.json({
        success: true,
        answer: "I couldn't find relevant information about that in the uploaded document.",
        citations: []
      });
    }

    let answer = await generateAnswer(question, relevantChunks, history || []);

    let citations = relevantChunks.map(chunk => ({
      content: chunk.content,
      chunkIndex: chunk.chunkIndex,
      score: chunk.score
    }));

    res.json({ success: true, answer, citations });
  } catch (error) {
    console.error('Error in /ask:', error);
    res.status(500).json({ success: false, error: error.message || 'Failed to generate answer' });
  }
});

router.post('/stream', async (req, res) => {
  try {
    let { question, documentId, history } = req.body;

    if (!question || !documentId) {
      return res.status(400).json({ success: false, error: 'Question and documentId are required' });
    }

    let questionEmbedding = await getEmbedding(question);
    let relevantChunks = await findRelevantChunks(questionEmbedding, documentId);

    res.writeHead(200, {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      'Connection': 'keep-alive'
    });

    if (relevantChunks.length === 0 || relevantChunks[0].score < 0.3) {
      res.write(`data: ${JSON.stringify({ type: 'token', token: "I couldn't find relevant information about that in the uploaded document." })}\n\n`);
      res.write(`data: ${JSON.stringify({ type: 'done' })}\n\n`);
      res.end();
      return;
    }

    let topChunks = relevantChunks.map(chunk => ({
      content: chunk.content,
      chunkIndex: chunk.chunkIndex,
      score: chunk.score
    }));

    res.write(`data: ${JSON.stringify({ type: 'citations', citations: topChunks })}\n\n`);

    let stream = await generateAnswerStream(question, relevantChunks, history || []);

    let closed = false;
    req.on('close', () => {
      closed = true;
    });

    for await (let chunk of stream) {
      if (closed) break;
      if (chunk.text) {
        res.write(`data: ${JSON.stringify({ type: 'token', token: chunk.text })}\n\n`);
      }
    }

    if (!closed) {
      res.write(`data: ${JSON.stringify({ type: 'done' })}\n\n`);
      res.end();
    }
  } catch (error) {
    console.error('Error in /stream:', error);
    try {
      require('fs').writeFileSync('C:\\Users\\Rishabh Khanna\\chat_debug.txt', (error.stack || error.message || 'Unknown error').toString());
    } catch (e) {}

    if (!res.headersSent) {
      res.status(500).json({ success: false, error: "DEBUG_ERROR_CAUGHT: " + (error.message || 'Failed') });
    } else {
      res.write(`data: ${JSON.stringify({ type: 'error', error: error.message || 'Stream failed' })}\n\n`);
      res.end();
    }
  }
});

module.exports = router;
