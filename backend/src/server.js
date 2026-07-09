const http = require("http");

const app = require("./app");

const { initializeSocket } = require("./socket/socket");

const PORT = process.env.PORT || 5000;

const server = http.createServer(app);

initializeSocket(server);

server.listen(PORT, () => {

    console.log(`🚀 VoiceLink Backend running on port ${PORT}`);

});