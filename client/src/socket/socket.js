import { io } from "socket.io-client";

export const socket = io(import.meta.env.VITE_SOCKET_URL, { autoConnect: false });

export const connectSocket = (token) => {
  socket.auth = { token };
  if (!socket.connected) socket.connect();
};

export const disconnectSocket = () => {
  if (socket.connected) socket.disconnect();
};
socket.on("connect", () => console.log("SOCKET connected", socket.id));
socket.on("connect_error", (e) => console.log("SOCKET error:", e.message));
socket.onAny((event, ...args) => console.log("SOCKET event:", event, args));