"use client";

import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { increaseUnread } from "@/redux/slices/chatSlice";
import { getSocket } from "@/utils/socket";
import { RootState } from "@/redux/store";

export default function ChatListener() {
  const dispatch = useDispatch();
  const currentUserId = useSelector((state: RootState) => state.auth.user?._id);

  useEffect(() => {
    const socket = getSocket();
    if (!socket) return;

    const handleNewMessage = (data: any) => {
      console.log("💬 New message received:", data);

      // Sirf tab increment karo jab current user sender NA ho (receiver ho)
      if (data.senderId !== currentUserId) {
        dispatch(increaseUnread());
      }
    };

    const handleMessageStatusUpdate = (data: any) => {
      console.log("💬 Message status update:", data);
    };

    const handleMessageSeenUpdate = (data: any) => {
      console.log("💬 Message seen update:", data);
    };

    const handleTyping = (data: any) => {
      console.log("💬 User typing:", data);
    };

    const handleStopTyping = (data: any) => {
      console.log("💬 User stopped typing:", data);
    };

    socket.on("newMessage", handleNewMessage);
    socket.on("messageStatusUpdate", handleMessageStatusUpdate);
    socket.on("messageSeenUpdate", handleMessageSeenUpdate);
    socket.on("typing", handleTyping);
    socket.on("stopTyping", handleStopTyping);

    return () => {
      socket.off("newMessage", handleNewMessage);
      socket.off("messageStatusUpdate", handleMessageStatusUpdate);
      socket.off("messageSeenUpdate", handleMessageSeenUpdate);
      socket.off("typing", handleTyping);
      socket.off("stopTyping", handleStopTyping);
    };
  }, [dispatch, currentUserId]);

  return null;
}