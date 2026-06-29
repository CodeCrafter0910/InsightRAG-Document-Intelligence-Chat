const { GoogleGenAI } = require('@google/genai');

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

const getEmbedding = async (text) => {
  let result = await ai.models.embedContent({
    model: 'gemini-embedding-001',
    contents: text,
  });
  return result.embeddings[0].values;
};

const getEmbeddings = async (texts) => {
  let embeddings = [];
  let batchSize = 5;

  for (let i = 0; i < texts.length; i += batchSize) {
    let batch = texts.slice(i, i + batchSize);
    let batchResults = await Promise.all(batch.map(text => getEmbedding(text)));
    embeddings.push(...batchResults);

    if (i + batchSize < texts.length) {
      await new Promise(resolve => setTimeout(resolve, 500));
    }
  }

  return embeddings;
};

module.exports = { getEmbedding, getEmbeddings };
