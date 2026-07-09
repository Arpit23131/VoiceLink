const onlineUsers = new Map();
const socketToUser = new Map();

function addUser(userId, socketId) {

    onlineUsers.set(userId, socketId);
    socketToUser.set(socketId, userId);

}

function removeUser(userId) {

    const socketId = onlineUsers.get(userId);

    onlineUsers.delete(userId);

    if (socketId) {

        socketToUser.delete(socketId);

    }

}

function getSocketId(userId) {

    return onlineUsers.get(userId);

}

function getUserId(socketId) {

    return socketToUser.get(socketId);

}

function getOnlineUsers() {

    return onlineUsers;

}

module.exports = {

    addUser,
    removeUser,
    getSocketId,
    getUserId,
    getOnlineUsers

};