const dotenv = require('dotenv');
dotenv.config();
const { generateAnswerStream } = require('./services/llm');

async function run() {
  try {
    const question = "What is the document about?";
    const chunks = [{content: "This document is about testing."}];
    
    console.log("Calling generateAnswerStream...");
    const stream = await generateAnswerStream(question, chunks, []);
    let out = "";
    for await (const chunk of stream) {
      out += chunk.text;
    }
    require('fs').writeFileSync('C:\\Users\\Rishabh Khanna\\test_llm_out.txt', 'Success: ' + out);
  } catch (err) {
    require('fs').writeFileSync('C:\\Users\\Rishabh Khanna\\test_llm_out.txt', 'Error: ' + (err.stack || err.message));
  }
}
run();
