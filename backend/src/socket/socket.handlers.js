const {
    addUser,
    removeUser
} = require("./socket.store");

const userService =
require("../modules/users/user.service");

const connectionService =
require("../modules/connections/connection.service");

const {
    getSocketId
} = require("./socket.store");

const {

    createCall,
    getCaller,
    getReceiver,
    removeCall,
    isBusy

} = require("./call.store");

let ioInstance;

async function notifyConnections(userId, event) {

    const connectedUsers =
        await connectionService.getConnectedUserIds(userId);

    for (const friendId of connectedUsers) {

        const socketId = getSocketId(friendId);

        if (socketId) {

            ioInstance.to(socketId).emit(event, {
                userId
            });

        }

    }

}

function registerSocketHandlers(io) {

    ioInstance = io;

    io.on("connection", async (socket) => {

        console.log(
            `✅ ${socket.user.username} connected`
        );

        addUser(socket.user.id, socket.id);

        console.log(
            "Stored:",
            socket.user.id,
            socket.id
        );

        await userService.updateOnlineStatus(

            socket.user.id,

            true

        );

        await notifyConnections(

            socket.user.id,

            "user-online"

        );

        socket.on("disconnect", async () => {

            console.log(
                `❌ ${socket.user.username} disconnected`
            );

            await userService.updateOnlineStatus(

                socket.user.id,

                false

            );

            await notifyConnections(

                socket.user.id,

                "user-offline"

            );

            removeUser(socket.user.id);

        });

        socket.on("call-user", async (data) => {

            console.log("📞 Call received");
            console.log("Caller:", socket.user.username);
            console.log("Receiver ID:", data.receiverId);

            const receiverSocketId = getSocketId(data.receiverId);

            if (isBusy(socket.user.id)) {

                return socket.emit("user-busy", {
                    message: "You are already in another call."
                });

            }

            if (isBusy(data.receiverId)) {

                console.log("📞 User Busy");

                return socket.emit("user-busy", {
                    message: "User is busy"
                });

            }

            console.log("Receiver Socket:", receiverSocketId);

            if (!receiverSocketId) {

                console.log("❌ Receiver Offline");

                return socket.emit("call-failed", {
                    message: "User is offline"
                });

            }

            console.log("✅ Emitting incoming-call");

            createCall(

                socket.user.id,

                data.receiverId

            );

            io.to(receiverSocketId).emit("incoming-call", {

                caller: {

                    id: socket.user.id,

                    username: socket.user.username,

                    displayName: socket.user.displayName

                }

            });

            socket.emit("calling", {

                receiverId: data.receiverId

            });

            console.log("✅ Event emitted");

        });

        socket.on("accept-call", () => {

            console.log("✅ accept-call received");

            const callerId = getCaller(socket.user.id);

            console.log("Caller ID:", callerId);

            if (!callerId) {

                console.log("❌ Caller ID not found");

                return;

            }

            const callerSocket = getSocketId(callerId);

            console.log("Caller Socket:", callerSocket);

            if (!callerSocket) {

                console.log("❌ Caller socket not found");

                return;

            }

            console.log("✅ Emitting call-accepted");

            removeCall(socket.user.id);

            io.to(callerSocket).emit("call-accepted", {

                receiver: {

                    id: socket.user.id,

                    username: socket.user.username

                }

            });

            removeCall(socket.user.id);

        });

        socket.on("reject-call", () => {

            const callerId = getCaller(socket.user.id);

            if (!callerId) {

                return;

            }

            const callerSocket = getSocketId(callerId);

            if (!callerSocket) {

                return;

            }

            io.to(callerSocket).emit("call-rejected", {

                receiver: {

                    id: socket.user.id,

                    username: socket.user.username,

                    displayName: socket.user.displayName

                }

            });

            removeCall(socket.user.id);

        });

        socket.on("cancel-call", () => {

            console.log("📞 Caller Cancelled");

            const receiverId = getReceiver(socket.user.id);

            console.log("Receiver ID:", receiverId);

            if (!receiverId) {

                console.log("❌ Receiver not found");

                return;

            }

            const receiverSocket = getSocketId(receiverId);

            console.log("Receiver Socket:", receiverSocket);

            if (!receiverSocket) {

                console.log("❌ Receiver socket not found");

                removeCall(receiverId);

                return;

            }

            console.log("📤 Sending call-cancelled");

            io.to(receiverSocket).emit("call-cancelled");

            console.log("✅ Event sent");

            removeCall(receiverId);

        });

        socket.on("offer", (data) => {

            const receiverSocketId = getSocketId(data.receiverId);

            if (!receiverSocketId) return;

            io.to(receiverSocketId).emit("offer", {

                offer: data.offer,

                caller: {

                    id: socket.user.id,

                    username: socket.user.username

                }

            });

        });

        socket.on("answer", (data) => {

            const receiverSocketId = getSocketId(data.receiverId);

            if (!receiverSocketId) return;

            io.to(receiverSocketId).emit("answer", {

                answer: data.answer,

                receiver: {

                    id: socket.user.id,

                    username: socket.user.username

                }

            });

        });

        socket.on("ice-candidate", (data) => {

            const receiverSocketId = getSocketId(data.receiverId);

            if (!receiverSocketId) return;

            io.to(receiverSocketId).emit("ice-candidate", {

                candidate: data.candidate,

                senderId: socket.user.id

            });

        });

        socket.on("end-call", (data) => {

            console.log("📞 End Call Request");
            console.log("Sender:", socket.user.username);
            console.log("Receiver:", data.receiverId);

            const receiverSocket = getSocketId(data.receiverId);

            console.log("Receiver Socket:", receiverSocket);

            if (!receiverSocket) return;

            console.log("📤 Emitting call-ended");

            io.to(receiverSocket).emit("call-ended", {

                senderId: socket.user.id

            });

            removeCall(data.receiverId);

        });

        socket.on("call-timeout", ({ receiverId }) => {

            console.log("⏰ Call Timeout");

            const receiverSocket = getSocketId(receiverId);

            if (!receiverSocket) {

                removeCall(receiverId);
                return;

            }

            io.to(receiverSocket).emit("call-timeout");

            removeCall(receiverId);

        });

    });



}

module.exports = registerSocketHandlers;