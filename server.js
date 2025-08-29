// server.js
const http = require("http");

// create a server
const server = http.createServer((req, res) => {
    res.writeHead(200, { "Content-Type": "text/plain" });
    res.end("Hello, World! This is a plain Node.js server");
});

// listen on port 3000
server.listen(80, () => {
    console.log("Server running");
});
