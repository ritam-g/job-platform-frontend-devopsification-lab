"use client";

import { useEffect, useState } from "react";
import ProtectedPage from "@/components/ProtectedPage";
import { apiFetch } from "@/utils/api";
import { useSelector } from "react-redux";
import { RootState } from "@/redux/store";
import { useRouter } from "next/navigation";
import { FiArrowLeft, FiArrowRight } from "react-icons/fi";

type Interview = {
  id: number;
  jobId: number;
  date: string;
  time: string;
  duration: number;
  meetingLink?: string;
  status: "scheduled" | "completed" | "cancelled";
  job: {
    title: string;
    companyName: string;
    location: string;
  } | null;
  recruiter: {
    name: string;
    email: string;
  } | null;
};

const TABS = ["scheduled", "completed", "cancelled"];

export default function CandidateInterviewsPage() {
  const user = useSelector((state: RootState) => state.auth.user);
  const [interviews, setInterviews] = useState<Interview[]>([]);
  const [activeTab, setActiveTab] = useState("scheduled");
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({
    totalPages: 1,
    currentPage: 1,
    totalItems: 0,
  });

  const fetchInterviews = async () => {
    try {
      setLoading(true);
      const res = await apiFetch(
        `interview/candidate/${user?._id}?status=${activeTab}&page=${page}&limit=6`,
        { method: "GET" },
      );
      const data = await res.json();
      setInterviews(data.interviews);
      setPagination(data.pagination);
    } catch {
      setInterviews([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!user?._id) return;
    fetchInterviews();
  }, [page, activeTab, user?._id]);

  const statusBadge = (status: string) => {
    switch (status) {
      case "scheduled":
        return "bg-blue-100 text-blue-700";
      case "completed":
        return "bg-green-100 text-green-700";
      case "cancelled":
        return "bg-red-100 text-red-700";
      default:
        return "bg-gray-100 text-gray-600";
    }
  };

  return (
    <ProtectedPage allowedRoles={["candidate"]}>
      <main className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-8">
        <div className="max-w-4xl mx-auto">
          {/* PAGE TITLE */}
          <h1 className="text-3xl font-extrabold text-indigo-700 mb-8">
            My Interviews
          </h1>

          {/* TABS */}
          <div className="flex gap-3 mb-6 overflow-x-auto">
            {TABS.map((tab) => (
              <button
                key={tab}
                onClick={() => {
                  setActiveTab(tab);
                  setPage(1);
                }}
                className={`px-4 py-2 rounded-full text-sm capitalize border transition cursor-pointer ${
                  activeTab === tab
                    ? "bg-indigo-600 text-white border-indigo-600"
                    : "border-gray-300 text-gray-700 hover:bg-indigo-50"
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          {/* CONTENT */}
          {loading ? (
            <div className="text-center py-10 text-xl text-gray-600">
              Loading interviews…
            </div>
          ) : interviews.length === 0 ? (
            <div className="text-center py-10 text-gray-500 text-lg">
              No {activeTab} interviews found.
            </div>
          ) : (
            <div className="space-y-4">
              {interviews.map((i) => (
                <div
                  key={i.id}
                  className="p-6 border border-gray-200 rounded-xl shadow-md bg-white transition hover:shadow-lg"
                >
                  <div className="flex justify-between">
                    {/* LEFT */}
                    <div>
                      <h2 className="text-lg font-semibold text-indigo-700">
                        {i.job?.title ?? "Job Removed"}
                      </h2>
                      <p className="text-sm text-gray-600">
                        {i.job?.companyName ?? "Unknown Company"}
                      </p>

                      {i.job?.location && (
                        <p className="text-sm text-gray-500">
                          {i.job.location}
                        </p>
                      )}

                      <p className="text-xs mt-2 text-gray-400">
                        Interview on {new Date(i.date).toLocaleDateString()} •{" "}
                        {i.time} • {i.duration} mins
                      </p>

                      {/* VIEW JOB */}
                      {i.job && (
                        <button
                          onClick={() =>
                            router.push(`/jobs/${i.jobId}`)
                          }
                          className="mt-4 px-4 py-2 text-sm rounded-md border bg-indigo-50 text-indigo-600 hover:bg-indigo-100 cursor-pointer"
                        >
                          View Job Details
                        </button>
                      )}
                    </div>

                    {/* RIGHT */}
                    <div className="flex flex-col items-end justify-between gap-3">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-medium ${statusBadge(
                          i.status,
                        )}`}
                      >
                        {i.status}
                      </span>

                      {i.meetingLink && (
                        <a
                          href={i.meetingLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-indigo-600 text-sm underline cursor-pointer"
                        >
                          Join Meeting →
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* PAGINATION */}
          {pagination.totalPages > 1 && (
            <div className="flex items-center justify-center gap-4 mt-8">
              <button
                disabled={page === 1}
                onClick={() => setPage((p) => p - 1)}
                className="px-3 py-2 border rounded disabled:opacity-40 cursor-pointer"
              >
                <FiArrowLeft />
              </button>

              <span className="text-gray-700">
                Page {pagination.currentPage} of {pagination.totalPages}
              </span>

              <button
                disabled={page === pagination.totalPages}
                onClick={() => setPage((p) => p + 1)}
                className="px-3 py-2 border rounded disabled:opacity-40 cursor-pointer"
              >
                <FiArrowRight />
              </button>
            </div>
          )}
        </div>
      </main>
    </ProtectedPage>
  );
}
