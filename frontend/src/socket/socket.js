import { io } from "socket.io-client";

let socket = null;

export function connectSocket(token) {

    if (socket) {

        return socket;

    }

    socket = io("http://localhost:5000", {

        auth: {

            token

        }

    });

    socket.on("connect", () => {

        console.log("🟢 Socket Connected");

    });

    socket.on("disconnect", () => {

        console.log("🔴 Socket Disconnected");

    });

    return socket;

}

export function getSocket() {

    return socket;

}

export function disconnectSocket() {

    if (socket) {

        socket.disconnect();

        socket = null;

    }

}