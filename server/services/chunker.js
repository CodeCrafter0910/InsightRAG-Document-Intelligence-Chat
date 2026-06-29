const chunkText = (text, chunkSize = 500, overlap = 100) => {
  let cleaned = text.replace(/\n{3,}/g, '\n\n').trim();
  if (!cleaned) return [];

  let sentences = [];
  let paragraphs = cleaned.split('\n\n');
  for (let p of paragraphs) {
    let trimmed = p.trim();
    if (!trimmed) continue;
    let parts = trimmed.split(/(?<=[.!?])\s+/);
    sentences.push(...parts);
  }

  let chunks = [];
  let currentChunk = '';
  let index = 0;

  for (let sentence of sentences) {
    if (currentChunk.length + sentence.length + 1 > chunkSize && currentChunk.length > 0) {
      chunks.push({ content: currentChunk.trim(), chunkIndex: index });
      index++;
      let overlapText = currentChunk.slice(-overlap);
      currentChunk = overlapText + ' ' + sentence;
    } else {
      currentChunk = currentChunk ? currentChunk + ' ' + sentence : sentence;
    }
  }

  if (currentChunk.trim()) {
    chunks.push({ content: currentChunk.trim(), chunkIndex: index });
  }

  return chunks;
};

module.exports = { chunkText };
