"use client";

import { useEffect } from "react";
import {
  connectNotificationSocket,
  disconnectNotificationSocket,
} from "@/utils/notificationSocket";

export default function SocketProvider() {
  useEffect(() => {
    connectNotificationSocket();

    return () => {
      disconnectNotificationSocket();
    };
  }, []);

  return null;
}
