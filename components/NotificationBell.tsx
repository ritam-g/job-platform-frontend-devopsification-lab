"use client";

import { FiBell } from "react-icons/fi";
import { useRouter } from "next/navigation";
import { useSelector, useDispatch } from "react-redux";
import { RootState } from "@/redux/store";
import { markAsRead } from "@/redux/slices/notificationSlice";
import { apiFetch } from "@/utils/api";
import { useEffect, useRef, useState } from "react";

export default function NotificationBell() {
  const router = useRouter();
  const dispatch = useDispatch();

  const { notifications, unreadCount } = useSelector(
    (state: RootState) => state.notifications,
  );

  const [open, setOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const latestNotifications = notifications.slice(0, 5);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const redirectFromNotification = (router: any, notification: any) => {
    const { metadata } = notification;
    if (!metadata || !metadata.entity) return;

    switch (metadata.entity) {
      case "application":
        if (metadata.jobId) {
          router.push(`/recruiter/jobs/${metadata.jobId}/applications`);
        }
        break;

      case "interview":
        router.push("/candidate/interviews");
        break;

      default:
        console.log("Unknown notification entity:", metadata.entity);
    }
  };

  const handleNotificationClick = async (notification: any) => {
    if (!notification.read) {
      try {
        await apiFetch(`notification/${notification._id}/read`, {
          method: "PUT",
        });
        dispatch(markAsRead(notification._id));
      } catch (err) {
        console.log("Mark read failed", err);
      }
    }

    setOpen(false);
    redirectFromNotification(router, notification);
  };

  return (
    <div className="relative" ref={dropdownRef}>
      {/* Bell Button */}
      <button
        onClick={() => setOpen((prev) => !prev)}
        className="relative p-2 rounded-full hover:bg-gray-100 transition cursor-pointer"
      >
        <FiBell size={20} />

        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 bg-red-600 text-white text-[10px] min-w-[18px] h-[18px] flex items-center justify-center rounded-full px-1">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>

      {/* Dropdown */}
      {open && (
        <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-lg border z-50">
          <div className="p-3 border-b flex justify-between items-center">
            <span className="font-medium text-sm">Notifications</span>
            <button
              onClick={() => {
                setOpen(false);
                router.push("/notifications");
              }}
              className="text-xs text-blue-600 hover:underline"
            >
              View all
            </button>
          </div>

          {/* List */}
          {latestNotifications.length === 0 ? (
            <div className="p-4 text-sm text-gray-500 text-center">
              No notifications
            </div>
          ) : (
            <div className="max-h-96 overflow-auto">
              {latestNotifications.map((n) => (
                <div
                  key={n._id}
                  onClick={() => handleNotificationClick(n)}
                  className={`px-4 py-3 cursor-pointer border-b last:border-b-0
                    ${
                      n.read
                        ? "bg-white hover:bg-gray-50"
                        : "bg-blue-50 hover:bg-blue-100"
                    }`}
                >
                  <p
                    className={`text-sm ${
                      n.read ? "text-gray-700" : "text-gray-900 font-medium"
                    }`}
                  >
                    {n.message}
                  </p>
                  <p className="text-xs text-gray-400 mt-1">
                    {new Date(n.createdAt).toLocaleString()}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
