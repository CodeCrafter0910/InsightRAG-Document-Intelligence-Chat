const { GoogleGenAI } = require('@google/genai');

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

const buildPrompt = (question, chunks, chatHistory) => {
  let context = chunks.map((chunk, i) => `[Source ${i + 1}]: ${chunk.content}`).join('\n\n');

  let systemInstruction = 'You are a helpful assistant that answers questions based only on the provided document excerpts. If the provided sources do not contain enough information to answer the question, say "I couldn\'t find relevant information about that in the uploaded document." Always reference which source(s) you used by mentioning [Source X] in your answer.';

  let contents = [];
  
  if (chatHistory && chatHistory.length > 0) {
    for (let msg of chatHistory) {
      contents.push({ role: msg.role === 'user' ? 'user' : 'model', parts: [{ text: msg.content }] });
    }
  }

  let userMessage = `Here are the relevant excerpts from the document:\n\n${context}\n\nQuestion: ${question}`;
  contents.push({ role: 'user', parts: [{ text: userMessage }] });

  return { systemInstruction, contents };
};

const generateAnswer = async (question, chunks, chatHistory = []) => {
  const { systemInstruction, contents } = buildPrompt(question, chunks, chatHistory);
  
  const result = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    config: { systemInstruction },
    contents
  });

  return result.text;
};

const generateAnswerStream = async (question, chunks, chatHistory = []) => {
  const { systemInstruction, contents } = buildPrompt(question, chunks, chatHistory);
  
  const stream = await ai.models.generateContentStream({
    model: 'gemini-2.5-flash',
    config: { systemInstruction },
    contents
  });

  return stream;
};

module.exports = { generateAnswer, generateAnswerStream };
