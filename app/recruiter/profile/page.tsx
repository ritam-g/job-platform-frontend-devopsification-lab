"use client";

import { useRouter } from "next/navigation";
import { useSelector, useDispatch } from "react-redux";
import { RootState } from "@/redux/store";
import { apiFetch } from "@/utils/api";
import { logout } from "@/redux/slices/authSlice";
import ProtectedPage from "@/components/ProtectedPage";
import { FiLogOut } from "react-icons/fi";

export default function RecruiterProfilePage() {
  const router = useRouter();
  const dispatch = useDispatch();

  const user = useSelector((state: RootState) => state.auth.user);

  const handleLogout = async () => {
    try {
      const res = await apiFetch("user/logout", {
        method: "POST",
      });

      if(res.ok) {
        dispatch(logout());
        router.push("/login");
      }
    } catch (error) {
      console.error("Logout failed", error);
    }
  };

  return (
    <ProtectedPage allowedRoles={["recruiter"]}>
      <main className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-6 md:p-10">
        <div className="max-w-2xl mx-auto bg-white shadow-lg rounded-xl p-8 border border-gray-200 flex flex-col justify-between min-h-[400px]">
          <div>
            <h1 className="text-3xl font-extrabold text-indigo-700 mb-8">
              Recruiter Profile
            </h1>

            <div className="space-y-6">
              <div>
                <label className="text-gray-500 text-sm font-semibold uppercase tracking-wide">
                  Email
                </label>
                <p className="text-lg font-semibold text-gray-800 mt-1">
                  {user?.email || "-"}
                </p>
              </div>
            </div>
          </div>

          {/* Logout Button */}
          <div className="flex justify-end mt-10">
            <button
              onClick={handleLogout}
              className="px-6 py-3 bg-red-600 text-white font-semibold rounded-lg hover:bg-red-700 shadow-md flex items-center gap-2 transition cursor-pointer"
            >
              <FiLogOut size={18} />
              Logout
            </button>
          </div>
        </div>
      </main>
    </ProtectedPage>
  );
}
