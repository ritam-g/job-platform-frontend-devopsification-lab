"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { FiEdit2, FiLoader, FiLogOut } from "react-icons/fi";
import ProtectedPage from "@/components/ProtectedPage";
import { apiFetch } from "@/utils/api";
import { useDispatch, useSelector } from "react-redux";
import { logout } from "@/redux/slices/authSlice";
import { RootState } from "@/redux/store";

export default function CandidateProfilePage() {
  const router = useRouter();
  const dispatch = useDispatch();
  const user = useSelector((state: RootState) => state.auth.user);

  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchProfile = async () => {
    try {
      setLoading(true);

      const res = await apiFetch(`user/profile/${user?._id}`, {
        method: "GET",
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.message || "Failed to load profile");
        setLoading(false);
        return;
      }

      setProfile(data.profile);
    } catch (err) {
      setError("Something went wrong while loading profile");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  const handleLogout = async () => {
    try {
      const res = await apiFetch("user/logout", {
        method: "POST",
      });

      if(res.ok) {
        dispatch(logout());
        router.push("/login");
      }
    } catch (err) {
      console.error("Logout failed", err);
    } 
  };

  if (loading) {
    return (
      <ProtectedPage allowedRoles={["candidate"]}>
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
          <FiLoader className="animate-spin text-3xl text-indigo-600" />
        </div>
      </ProtectedPage>
    );
  }

  return (
    <ProtectedPage allowedRoles={["candidate"]}>
      <main className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-6 md:p-10">
        <div className="max-w-3xl mx-auto bg-white shadow-lg rounded-xl p-8 border border-gray-200">
          <div className="flex items-center justify-between mb-8">
            <h1 className="text-3xl font-extrabold text-indigo-700">
              My Profile
            </h1>

            <button
              onClick={() => router.push("/candidate/profile/edit")}
              className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 shadow cursor-pointer"
            >
              <FiEdit2 /> Edit
            </button>
          </div>

          {error && (
            <div className="mb-6 p-3 bg-red-100 text-red-600 rounded-lg">
              {error}
            </div>
          )}

          {profile && (
            <div className="space-y-6">
              <div>
                <p className="text-sm text-gray-500">Name</p>
                <p className="text-lg font-semibold text-gray-800">
                  {profile.firstName} {profile.lastName}
                </p>
              </div>

              <div>
                <p className="text-sm text-gray-500">Bio</p>
                <p className="text-gray-800">{profile.bio}</p>
              </div>

              <div>
                <p className="text-sm text-gray-500">Skills</p>
                <div className="flex flex-wrap gap-2 mt-2">
                  {profile.skills?.map((skill: string, idx: number) => (
                    <span
                      key={idx}
                      className="px-3 py-1 bg-indigo-100 text-indigo-700 rounded-full text-sm font-medium"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-sm text-gray-500">Location</p>
                <p className="text-gray-800">{profile.location}</p>
              </div>

              <div>
                <p className="text-sm text-gray-500">Resume</p>
                <a
                  href={profile.resumeUrl}
                  target="_blank"
                  className="text-indigo-600 font-semibold hover:underline"
                >
                  View Resume
                </a>
              </div>
            </div>
          )}

          <div className="mt-10 pt-6 border-t border-gray-200 flex justify-end">
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 px-6 py-3 bg-red-500 text-white font-semibold rounded-lg hover:bg-red-600 shadow cursor-pointer"
            >
              <FiLogOut /> Logout
            </button>
          </div>
        </div>
      </main>
    </ProtectedPage>
  );
}
