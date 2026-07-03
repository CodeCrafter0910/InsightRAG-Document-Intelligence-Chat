const { GoogleGenerativeAI } = require('@google/generative-ai');

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

const buildPrompt = (question, chunks, chatHistory) => {
  let context = chunks.map((chunk, i) => `[Source ${i + 1}]: ${chunk.content}`).join('\n\n');

  let systemInstruction = 'You are a helpful assistant that answers questions based only on the provided document excerpts. If the provided sources do not contain enough information to answer the question, say "I couldn\'t find relevant information about that in the uploaded document." Always reference which source(s) you used by mentioning [Source X] in your answer.';

  let conversationHistory = chatHistory.map(msg => `${msg.role === 'user' ? 'User' : 'Assistant'}: ${msg.content}`).join('\n');

  let fullPrompt = `${systemInstruction}\n\nHere are the relevant excerpts from the document:\n\n${context}\n\n${conversationHistory ? 'Previous conversation:\n' + conversationHistory + '\n\n' : ''}Question: ${question}`;

  return fullPrompt;
};

const generateAnswer = async (question, chunks, chatHistory = []) => {
  const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash-exp' });
  const prompt = buildPrompt(question, chunks, chatHistory);
  const result = await model.generateContent(prompt);
  return result.response.text();
};

const generateAnswerStream = async (question, chunks, chatHistory = []) => {
  const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash-exp' });
  const prompt = buildPrompt(question, chunks, chatHistory);
  const result = await model.generateContentStream(prompt);
  return result.stream;
};

module.exports = { generateAnswer, generateAnswerStream };
