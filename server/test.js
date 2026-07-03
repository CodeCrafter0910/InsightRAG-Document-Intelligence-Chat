const dotenv = require('dotenv');
dotenv.config();
const { GoogleGenAI } = require('@google/genai');

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

async function test() {
  try {
    const question = "What is the document about?";
    const chunks = [{content: "This document is about testing."}];
    
    let context = chunks.map((chunk, i) => `[Source ${i + 1}]: ${chunk.content}`).join('\n\n');
    let systemInstruction = 'You are a helpful assistant that answers questions based only on the provided document excerpts.';
    let contents = [];
    
    let userMessage = `Here are the relevant excerpts from the document:\n\n${context}\n\nQuestion: ${question}`;
    contents.push({ role: 'user', parts: [{ text: userMessage }] });
    
    console.log("Calling generateContentStream...");
    const stream = await ai.models.generateContentStream({
      model: 'gemini-2.5-flash',
      config: { systemInstruction },
      contents
    });
    
    for await (const chunk of stream) {
      console.log(chunk.text);
    }
    require('fs').writeFileSync('C:\\Users\\Rishabh Khanna\\OneDrive\\Desktop\\InsightRAG - Document Intelligence Chat\\server\\test_output.txt', 'Success');
  } catch (err) {
    require('fs').writeFileSync('C:\\Users\\Rishabh Khanna\\OneDrive\\Desktop\\InsightRAG - Document Intelligence Chat\\server\\test_output.txt', err.stack || err.message);
  }
}

test();
