import { logout } from "@/redux/slices/authSlice";
import { redirect } from "next/navigation";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

export async function apiFetch(endpoint: string, options: RequestInit = {}) {
  const isFormData = options.body instanceof FormData;

  const config: RequestInit = {
    ...options,
    credentials: "include",
    headers: {
      ...(isFormData ? {} : { "Content-Type": "application/json" }),
      ...(options.headers || {}),
    },
  };

  let response = await fetch(`${API_BASE}/${endpoint}`, config);

  if (response.status === 401 && endpoint !== "auth/refreshAccessToken") {
    const refreshResponse = await fetch(`${API_BASE}/auth/refreshAccessToken`, {
      method: "POST",
      credentials: "include",
    });

    if (refreshResponse.ok) {
      response = await fetch(`${API_BASE}/${endpoint}`, config);
    } else {
      if (typeof window !== "undefined") {
        window.location.href = "/login";
      } else {
        redirect("/login");
      }
      throw new Error("Unauthorized");
    }
  }

  return response;
}
