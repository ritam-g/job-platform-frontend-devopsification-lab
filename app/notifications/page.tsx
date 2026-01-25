"use client";

import { useDispatch, useSelector } from "react-redux";
import ProtectedPage from "@/components/ProtectedPage";
import { RootState } from "@/redux/store";
import { apiFetch } from "@/utils/api";
import { markAsRead, markAllAsRead } from "@/redux/slices/notificationSlice";
import { useRouter } from "next/navigation";

export default function NotificationsPage() {
  const router = useRouter();
  const dispatch = useDispatch();
  const { notifications } = useSelector(
    (state: RootState) => state.notifications,
  );

  const handleMarkRead = async (id: string) => {
    const notification = notifications.find((n) => n._id === id);
    if (!notification || notification.read) return;

    try {
      await apiFetch(`notification/${id}/read`, { method: "PUT" });
      dispatch(markAsRead(id));
    } catch (error) {
      console.log("Failed to mark notification read", error);
    }
  };

  const handleMarkAllRead = async () => {
    const unread = notifications.filter((n) => !n.read);
    if (unread.length === 0) return;

    try {
      await Promise.all(
        unread.map((n) =>
          apiFetch(`notification/${n._id}/read`, { method: "PUT" }),
        ),
      );
      dispatch(markAllAsRead());
    } catch (error) {
      console.log("Failed to mark all as read", error);
    }
  };

  const redirectFromNotification = (notification: any) => {
    const { metadata } = notification;
    if (!metadata || !metadata.entity) return;

    if (metadata.entity === "application" && metadata.jobId) {
      router.push(`/recruiter/jobs/${metadata.jobId}/applications`);
    }

    if (metadata.entity === "interview") {
      router.push("/candidate/interviews");
    }
  };

  return (
    <ProtectedPage allowedRoles={["candidate", "recruiter"]}>
      <main className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-8">
        <div className="max-w-4xl mx-auto">
          {/* HEADER */}
          <div className="flex justify-between items-center mb-8">
            <h1 className="text-3xl font-extrabold text-indigo-700">
              Notifications
            </h1>

            {notifications.some((n) => !n.read) && (
              <button
                onClick={handleMarkAllRead}
                className="text-sm font-medium text-indigo-600 hover:underline"
              >
                Mark all as read
              </button>
            )}
          </div>

          {/* EMPTY STATE */}
          {notifications.length === 0 ? (
            <div className="text-center py-12 text-gray-500 text-lg">
              No notifications yet.
            </div>
          ) : (
            <div className="flex flex-col gap-4">
              {notifications.map((n) => (
                <div
                  key={n._id}
                  onClick={async () => {
                    if (!n.read) {
                      await handleMarkRead(n._id);
                    }
                    redirectFromNotification(n);
                  }}
                  className={`p-5 rounded-xl border bg-white cursor-pointer transition
                    hover:shadow-md
                    ${
                      n.read
                        ? "border-gray-200"
                        : "border-indigo-300 bg-indigo-50"
                    }`}
                >
                  <div className="flex justify-between items-start gap-4">
                    {/* MESSAGE */}
                    <div className="flex-1">
                      <p
                        className={`text-sm ${
                          n.read ? "text-gray-700" : "text-gray-900 font-medium"
                        }`}
                      >
                        {n.message}
                      </p>

                      <p className="text-xs text-gray-500 mt-2">
                        {new Date(n.createdAt).toLocaleString()}
                      </p>
                    </div>

                    {/* STATUS */}
                    <div className="flex items-center gap-2">
                      {!n.read ? (
                        <span className="text-xs font-medium text-indigo-600">
                          New
                        </span>
                      ) : (
                        <span className="text-xs text-gray-400">Read</span>
                      )}

                      {!n.read && (
                        <span className="w-2 h-2 bg-indigo-600 rounded-full" />
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </ProtectedPage>
  );
}
