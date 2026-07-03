const express = require('express');
const fs = require('fs');
const router = express.Router();
const upload = require('../middleware/upload');
const Document = require('../models/Document');
const Chunk = require('../models/Chunk');
const { extractText } = require('../services/textExtractor');
const { chunkText } = require('../services/chunker');
const { getEmbeddings } = require('../services/embeddings');

router.post('/upload', (req, res, next) => {
  upload(req, res, async (err) => {
    if (err) {
      return res.status(400).json({ success: false, error: err.message });
    }

    try {
      if (!req.file) {
        return res.status(400).json({ success: false, error: 'No file uploaded' });
      }

      let { text, pages } = await extractText(req.file.path, req.file.mimetype);
      let chunks = chunkText(text);
      let chunkTexts = chunks.map(c => c.content);
      let embeddings = await getEmbeddings(chunkTexts);

      let document = await Document.create({
        filename: req.file.filename,
        originalName: req.file.originalname,
        fileType: req.file.mimetype,
        fileSize: req.file.size,
        totalChunks: chunks.length
      });

      let chunkDocs = chunks.map((chunk, i) => ({
        documentId: document._id,
        content: chunk.content,
        chunkIndex: chunk.chunkIndex,
        embedding: embeddings[i],
        pageNumber: Math.min(Math.ceil((chunk.chunkIndex + 1) / Math.max(Math.ceil(chunks.length / pages), 1)), pages)
      }));

      await Chunk.insertMany(chunkDocs);

      fs.unlinkSync(req.file.path);

      res.json({ success: true, document });
    } catch (error) {
      console.error('Error processing document:', error);
      require('fs').writeFileSync('C:\\Users\\Rishabh Khanna\\error_log.txt', error.stack || error.message);
      if (req.file && fs.existsSync(req.file.path)) {
        fs.unlinkSync(req.file.path);
      }
      res.status(500).json({ success: false, error: error.message || 'Failed to process document' });
    }
  });
});

router.get('/', async (req, res) => {
  try {
    let documents = await Document.find().sort({ uploadedAt: -1 });
    res.json({ success: true, documents });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Failed to fetch documents' });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    await Chunk.deleteMany({ documentId: req.params.id });
    await Document.findByIdAndDelete(req.params.id);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Failed to delete document' });
  }
});

module.exports = router;
