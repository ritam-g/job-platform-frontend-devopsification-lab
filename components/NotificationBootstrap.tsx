"use client";

import { useFetchNotifications } from "@/hooks/useFetchNotifications";

export default function NotificationBootstrap() {
  useFetchNotifications();
  return null;
}
