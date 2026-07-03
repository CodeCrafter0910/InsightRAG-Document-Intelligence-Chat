const http = require('http');

const req = http.request({
  hostname: 'localhost',
  port: 5000,
  path: '/api/chat/stream',
  method: 'POST',
  headers: {
    'Content-Type': 'application/json'
  }
}, (res) => {
  console.log(`STATUS: ${res.statusCode}`);
  res.on('data', (chunk) => {
    console.log(`BODY: ${chunk.toString()}`);
    require('fs').appendFileSync('C:\\Users\\Rishabh Khanna\\test_api_out.txt', chunk.toString());
  });
  res.on('end', () => {
    console.log('No more data in response.');
    require('fs').appendFileSync('C:\\Users\\Rishabh Khanna\\test_api_out.txt', '\nEND STATUS: ' + res.statusCode);
  });
});

req.on('error', (e) => {
  console.error(`problem with request: ${e.message}`);
  require('fs').writeFileSync('C:\\Users\\Rishabh Khanna\\test_api_out.txt', 'Error: ' + e.message);
});

// Write data to request body
req.write(JSON.stringify({
  question: 'Hello',
  documentId: '654321654321654321654321', // dummy hex string for mongoose ObjectId
  history: []
}));
req.end();
