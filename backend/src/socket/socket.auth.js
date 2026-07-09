const jwt = require("jsonwebtoken");
const prisma = require("../config/prisma");

async function authenticateSocket(socket, next) {

    try {

        const token = socket.handshake.auth.token;

        if (!token) {
            return next(new Error("Authentication failed"));
        }

        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        const user = await prisma.user.findUnique({
            where: {
                id: decoded.id
            },
            select: {
                id: true,
                username: true,
                displayName: true
            }
        });

        socket.user = user;

        next();

    }

    catch (error) {

        next(new Error("Authentication failed"));

    }

}

module.exports = authenticateSocket;