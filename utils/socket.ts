import { io, Socket } from "socket.io-client";

let socket: Socket | null = null;

export const initSocket = (token?: string): Socket => {
  if (socket) return socket;

  const socketUrl = process.env.NEXT_PUBLIC_SOCKET_URL || "http://localhost:5000";

  socket = io(socketUrl, {
    withCredentials: true,
    transports: ["websocket"],
    ...(token ? { auth: { token } } : {}),
  });

  socket.on("connect", () => {
    console.log("🔌 Socket connected:", socket?.id);
  });

  socket.on("disconnect", () => {
    console.log("🔌 Socket disconnected");
  });

  return socket;
};

export const getSocket = (): Socket | null => socket;

export const disconnectSocket = (): void => {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
};

// Backward-compatible aliases
export const connectNotificationSocket = initSocket;
export const disconnectNotificationSocket = disconnectSocket;
export const getNotificationSocket = getSocket;