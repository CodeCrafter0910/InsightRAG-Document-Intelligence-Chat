const dotenv = require('dotenv');
dotenv.config();
const { getEmbedding, getEmbeddings } = require('./services/embeddings');

async function run() {
  try {
    console.log("Testing getEmbedding...");
    let result = await getEmbedding("Hello world");
    console.log("getEmbedding success, dimension:", result.length);
  } catch (err) {
    console.error("getEmbedding failed:", err);
  }
}
run();
