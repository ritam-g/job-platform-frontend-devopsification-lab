"use client";

import { useEffect } from "react";
import { useDispatch } from "react-redux";
import { addNotification } from "@/redux/slices/notificationSlice";
import { getNotificationSocket } from "@/utils/notificationSocket";

export default function NotificationListener() {
  const dispatch = useDispatch();

  useEffect(() => {
    const socket = getNotificationSocket();
    if (!socket) return;

    socket.on("newNotification", (notification) => {
      console.log("🔔 New notification received:", notification);
      dispatch(addNotification(notification));
    });

    return () => {
      socket.off("newNotification");
    };
  }, [dispatch]);

  return null;
}
