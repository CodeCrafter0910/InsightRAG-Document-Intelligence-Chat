const { GoogleGenerativeAI } = require('@google/generative-ai');

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

const getEmbedding = async (text) => {
  const model = genAI.getGenerativeModel({ model: 'text-embedding-004' });
  const result = await model.embedContent(text);
  return result.embedding.values;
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
