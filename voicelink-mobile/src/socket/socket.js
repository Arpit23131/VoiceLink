import { io } from "socket.io-client";
import * as SecureStore from "expo-secure-store";
import { BASE_URL } from "../api/client";

// socket.io connects to the server root, not /api
const SOCKET_URL = BASE_URL.replace("/api", "");

let socket = null;

export async function connectSocket() {
  if (socket?.connected) return socket;

  const token = await SecureStore.getItemAsync("token");
  if (!token) throw new Error("No auth token — cannot connect socket");

  socket = io(SOCKET_URL, {
    auth: { token },
    transports: ["websocket"],
  });

  return new Promise((resolve, reject) => {
    socket.on("connect", () => resolve(socket));
    socket.on("connect_error", (err) => reject(err));
  });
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