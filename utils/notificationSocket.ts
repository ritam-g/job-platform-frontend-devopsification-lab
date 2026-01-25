import { io, Socket } from "socket.io-client";

let socket: Socket | null = null;

export const connectNotificationSocket = () => {
  if (socket) return socket;

  socket = io(process.env.NEXT_PUBLIC_NOTIFICATION_SOCKET_URL!, {
    /*auth: {
      token,
    },*/
    withCredentials: true, 
    transports: ["websocket"],
  });

  socket.on("connect", () => {
    console.log("🔔 Notification socket connected:", socket?.id);
  });

  socket.on("disconnect", () => {
    console.log("🔕 Notification socket disconnected");
  });

  return socket;
};

export const disconnectNotificationSocket = () => {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
};

export const getNotificationSocket = () => socket;
