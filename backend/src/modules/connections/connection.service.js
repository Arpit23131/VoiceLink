const connectionRepository = require("./connection.repository");
const userRepository = require("../users/user.repository");

async function sendRequest(senderId, username) {

    const receiver = await userRepository.findByUsername(username);

    if (!receiver) {

        throw new Error("User not found");

    }

    if (receiver.id === senderId) {

        throw new Error("You cannot send request to yourself");

    }

    const existing = await connectionRepository.findExistingConnection(

        senderId,
        receiver.id

    );

    if (existing) {

        throw new Error("Connection already exists");

    }

    return await connectionRepository.createConnection(

        senderId,
        receiver.id

    );

}
async function getPendingRequests(userId) {

    return await connectionRepository.getPendingRequests(userId);

}

async function acceptRequest(requestId, currentUserId) {

    const request = await connectionRepository.findById(requestId);

    if (!request) {

        throw new Error("Request not found");

    }

    if (request.receiverId !== currentUserId) {

        throw new Error("Unauthorized");

    }

    if (request.status !== "PENDING") {

        throw new Error("Request already processed");

    }

    return await connectionRepository.acceptConnection(requestId);

}

async function getConnections(userId) {

    const connections =
        await connectionRepository.getConnections(userId);

    return connections.map(connection => {

        if (connection.senderId === userId) {

            return connection.receiver;

        }

        return connection.sender;

    });

}
async function rejectRequest(requestId, userId) {

    const result =
        await connectionRepository.rejectRequest(
            requestId,
            userId
        );

    if (result.count === 0) {
        throw new Error("Request not found");
    }

}

async function getConnectedUserIds(userId) {

    const connections =
        await connectionRepository.getAcceptedConnections(userId);

    return connections.map(connection => {

        if (connection.senderId === userId) {

            return connection.receiverId;

        }

        return connection.senderId;

    });

}

module.exports = {

    sendRequest,
    getPendingRequests,
    acceptRequest,
    getConnections,
    rejectRequest,
    getConnectedUserIds

};