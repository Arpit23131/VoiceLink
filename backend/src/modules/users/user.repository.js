const prisma = require("../../config/prisma");

async function createUser(data) {
    return await prisma.user.create({
        data
    });
}

async function findByUsername(username) {
    return await prisma.user.findUnique({
        where: {
            username
        }
    });
}

async function findById(id) {

    return await prisma.user.findUnique({

        where: {
            id
        },

        select: {
            id: true,
            username: true,
            displayName: true,
            profilePicture: true,
            isOnline: true
        }

    });

}

async function searchUsers(query, currentUserId) {

    return await prisma.user.findMany({

        where: {
            AND: [

                {
                    OR: [
                        {
                            username: {
                                contains: query,
                                mode: "insensitive"
                            }
                        },
                        {
                            displayName: {
                                contains: query,
                                mode: "insensitive"
                            }
                        }
                    ]
                },

                {
                    id: {
                        not: currentUserId
                    }
                }

            ]
        },

        select: {
            id: true,
            username: true,
            displayName: true,
            profilePicture: true,
            isOnline: true
        },

        take: 20

    });

}

async function updateOnlineStatus(userId, status) {

    return prisma.user.update({

        where: {
            id: userId
        },

        data: {
            isOnline: status
        }

    });

}

module.exports = {
    createUser,
    findByUsername,
    findById,
    searchUsers,
    updateOnlineStatus
};