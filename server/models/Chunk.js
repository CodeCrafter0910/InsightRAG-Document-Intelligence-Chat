const mongoose = require('mongoose');

const chunkSchema = new mongoose.Schema({
  documentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Document', required: true },
  content: { type: String, required: true },
  chunkIndex: { type: Number, required: true },
  embedding: { type: [Number], required: true },
  pageNumber: { type: Number, default: 1 }
});

chunkSchema.index({ documentId: 1 });

module.exports = mongoose.model('Chunk', chunkSchema);
