const prisma = require("../../config/prisma");

async function findExistingConnection(senderId, receiverId) {

    return await prisma.connection.findFirst({

        where: {

            OR: [

                {
                    senderId,
                    receiverId
                },

                {
                    senderId: receiverId,
                    receiverId: senderId
                }

            ]

        }

    });

}

async function createConnection(senderId, receiverId) {

    return await prisma.connection.create({

        data: {

            senderId,
            receiverId

        }

    });

}

async function getPendingRequests(userId) {

    return await prisma.connection.findMany({

        where: {
            receiverId: userId,
            status: "PENDING"
        },

        include: {

            sender: {

                select: {

                    id: true,
                    username: true,
                    displayName: true,
                    profilePicture: true,
                    isOnline: true

                }

            }

        }

    });

}

async function findById(id) {

    return await prisma.connection.findUnique({

        where: {
            id
        }

    });

}

async function acceptConnection(id) {

    return await prisma.connection.update({

        where: {
            id
        },

        data: {

            status: "ACCEPTED"

        }

    });

}

async function getConnections(userId) {

    return await prisma.connection.findMany({

        where: {

            status: "ACCEPTED",

            OR: [

                {
                    senderId: userId
                },

                {
                    receiverId: userId
                }

            ]

        },

        include: {

            sender: {

                select: {

                    id: true,
                    username: true,
                    displayName: true,
                    profilePicture: true,
                    isOnline: true

                }

            },

            receiver: {

                select: {

                    id: true,
                    username: true,
                    displayName: true,
                    profilePicture: true,
                    isOnline: true

                }

            }

        }

    });

}
async function rejectRequest(requestId, userId) {

    return await prisma.connection.deleteMany({

        where: {
            id: requestId,
            receiverId: userId,
            status: "PENDING"
        }

    });

}

async function getAcceptedConnections(userId) {

    return prisma.connection.findMany({

        where: {

            status: "ACCEPTED",

            OR: [

                { senderId: userId },

                { receiverId: userId }

            ]

        }

    });

}

module.exports = {

    findExistingConnection,
    createConnection,
    getPendingRequests,
    findById,
    acceptConnection,
    getConnections,
    rejectRequest,
    getAcceptedConnections

};