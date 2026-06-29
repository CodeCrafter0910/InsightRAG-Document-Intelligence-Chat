const fs = require('fs');
const pdfParse = require('pdf-parse');

const extractText = async (filePath, mimeType) => {
  if (mimeType === 'application/pdf') {
    let buffer = fs.readFileSync(filePath);
    let data = await pdfParse(buffer);
    return { text: data.text, pages: data.numpages };
  }

  if (mimeType === 'text/plain') {
    let content = fs.readFileSync(filePath, 'utf-8');
    return { text: content, pages: 1 };
  }

  throw new Error('Unsupported file type');
};

module.exports = { extractText };
