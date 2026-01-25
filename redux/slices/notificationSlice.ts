import { createSlice, PayloadAction } from "@reduxjs/toolkit";

export type Notification = {
  _id: string;
  userId: string;
  message: string;
  type: "info" | "success" | "error";
  read: boolean;
  metadata?: any;
  createdAt: string;
};

type NotificationState = {
  notifications: Notification[];
  unreadCount: number;
};

const initialState: NotificationState = {
  notifications: [],
  unreadCount: 0,
};

const notificationSlice = createSlice({
  name: "notifications",
  initialState,
  reducers: {
    setNotifications(state, action: PayloadAction<Notification[]>) {
      state.notifications = action.payload;
      state.unreadCount = action.payload.filter((n) => !n.read).length;
    },

    addNotification(state, action: PayloadAction<Notification>) {
      state.notifications.unshift(action.payload);
      state.unreadCount += 1;
    },

    markAsRead(state, action: PayloadAction<string>) {
      const notification = state.notifications.find(
        (n) => n._id === action.payload,
      );
      if (notification && !notification.read) {
        notification.read = true;
        state.unreadCount -= 1;
      }
    },

    markAllAsRead(state) {
      state.notifications.forEach((n) => (n.read = true));
      state.unreadCount = 0;
    },

    clearNotifications() {
      return initialState;
    },
  },
});

export const {
  setNotifications,
  addNotification,
  markAsRead,
  markAllAsRead,
  clearNotifications,
} = notificationSlice.actions;

export default notificationSlice.reducer;
