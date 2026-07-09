const { Server } = require("socket.io");

const authenticateSocket = require("./socket.auth");
const registerSocketHandlers = require("./socket.handlers");

let io;

function initializeSocket(server) {

    io = new Server(server, {

        cors: {

            origin: "*"

        }

    });

    io.use(authenticateSocket);

    registerSocketHandlers(io);

    console.log("✅ Socket.IO initialized");

}

function getIO() {

    return io;

}

module.exports = {
    initializeSocket,
    getIO
};