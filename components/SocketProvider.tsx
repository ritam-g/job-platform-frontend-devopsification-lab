"use client";

import { useEffect } from "react";
import { initSocket, disconnectSocket } from "@/utils/socket";

export default function SocketProvider() {
  useEffect(() => {
    initSocket();

    return () => {
      disconnectSocket();
    };
  }, []);

  return null;
}
