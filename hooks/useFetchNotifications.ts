"use client";

import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { apiFetch } from "@/utils/api";
import { RootState } from "@/redux/store";
import { setNotifications } from "@/redux/slices/notificationSlice";

export const useFetchNotifications = () => {
  const dispatch = useDispatch();
  const user = useSelector((state: RootState) => state.auth.user);

  useEffect(() => {
    if (!user?._id) return;

    const fetchNotifications = async () => {
      try {
        const res = await apiFetch(`notification/`, {
          method: "GET",
        });

        if (!res.ok) console.log("Failed to fetch notifications");

        const data = await res.json();
        dispatch(setNotifications(data.notifications || []));
      } catch (error) {
        console.log("Fetch notifications failed:", error);
      }
    };

    fetchNotifications();
  }, [user?._id, dispatch]);
};
