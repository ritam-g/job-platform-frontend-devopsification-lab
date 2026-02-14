"use client";

import { usePathname, useRouter } from "next/navigation";
import Navbar from "./Navbar";
import useAuth from "@/hooks/useAuth";
import { useDispatch, useSelector } from "react-redux";
import { useEffect } from "react";
import { apiFetch } from "@/utils/api";
import { setUnreadCount } from "@/redux/slices/chatSlice";
import { RootState } from "@/redux/store";

export default function NavbarWrapper({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const user = useSelector((state: RootState) => state.auth.user);
  const loggedInUser = useAuth();

  const dispatch = useDispatch();

  // Pages where navbar must NOT appear
  const hideOnRoutes = ["/", "/login", "/register"];

  const shouldHideNavbar = hideOnRoutes.includes(pathname) || !loggedInUser;

  useEffect(() => {
    async function loadUnread() {
      try {
        const unread = await apiFetch("chat/unreadCount", { method: "GET" });
        const unreadMessages = await unread.json();
        dispatch(setUnreadCount(unreadMessages.unread || 0));
      } catch (error) {
        console.log(error);
      }
    }

    if (!shouldHideNavbar) {
      loadUnread(); // Fetch unread count on every page navigation
    }
  }, [pathname, shouldHideNavbar]);

  return (
    <>
      {!shouldHideNavbar && (
        <Navbar
          onMessagesClick={() => {}}
          onProfileClick={() => {
            if (user?.role === "candidate") {
              router.push("/candidate/profile");
            } else if (user?.role === "recruiter") {
              router.push("/recruiter/profile");
            } else {
              router.push("/"); // fallback safety
            }
          }}
        />
      )}

      {children}
    </>
  );
}
