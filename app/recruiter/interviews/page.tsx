"use client";

import { useEffect, useState } from "react";
import ProtectedPage from "@/components/ProtectedPage";
import { apiFetch } from "@/utils/api";
import { useSelector } from "react-redux";
import { RootState } from "@/redux/store";
import { useRouter } from "next/navigation";
import { FiArrowLeft, FiArrowRight, FiExternalLink } from "react-icons/fi";

type Interview = {
  id: number;
  candidateId: string;
  recruiterId: string;
  jobId: number;
  applicationId: number;
  scheduledAt: string;
  durationMinutes: number;
  status: string;
  meetingLink?: string;
  notes?: string;
  job: {
    title: string;
    companyName: string;
    location: string;
  } | null;
  candidate: {
    profile: {
      firstName: string;
      lastName: string;
      resumeUrl?: string;
      location?: string;
    };
  } | null;
};

const TABS = [
  { label: "Scheduled", value: "scheduled" },
  { label: "Completed", value: "completed" },
  { label: "Cancelled", value: "cancelled" },
];

export default function RecruiterInterviewsPage() {
  const router = useRouter();
  const recruiterId = useSelector((state: RootState) => state.auth.user?._id);

  const [activeTab, setActiveTab] = useState("scheduled");

  const [counts, setCounts] = useState({
    scheduled: 0,
    completed: 0,
    cancelled: 0,
  });

  const [interviews, setInterviews] = useState<Interview[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({
    totalPages: 1,
    currentPage: 1,
  });

  const fetchInterviews = async (status = activeTab, pageNumber = page) => {
    try {
      setLoading(true);

      const res = await apiFetch(
        `interview/recruiter/${recruiterId}?status=${status}&page=${pageNumber}&limit=6`,
        { method: "GET" }
      );

      const data = await res.json();

      setInterviews(data.interviews || []);
      setPagination(data.pagination);

      if (data.counts) {
        setCounts(data.counts);
      }
    } catch (error) {
      console.error("Failed to fetch interviews", error);
      setInterviews([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!recruiterId) return;

    setPage(1);
    fetchInterviews(activeTab, 1);
  }, [activeTab, recruiterId]);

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

  const updateInterviewStatus = async ( interviewId: number, status: "completed" | "cancelled" ) => {
      try {
        await apiFetch(`interview/${interviewId}/status`, {
          method: "PUT",
          body: JSON.stringify({ status }),
        });

        setInterviews((prev) => prev.filter((i) => i.id !== interviewId));

        setCounts((prev) => ({
          ...prev,
          scheduled: Math.max(0, prev.scheduled - 1),
          [status]: prev[status] + 1,
        }));
      } catch {
        alert("Failed to update interview status");
      }
  };


  const handleReschedule = (interview: Interview) => {
    router.push(
      `/recruiter/interview/schedule?candidateId=${interview.candidateId}&jobId=${interview.jobId}&applicationId=${interview.applicationId}`
    );
  };

  return (
    <ProtectedPage allowedRoles={["recruiter"]}>
      <main className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-8">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-3xl font-extrabold text-indigo-700 mb-6">
            My Interviews
          </h1>

          {/* TABS */}
          <div className="flex gap-3 mb-8 flex-wrap">
            {TABS.map((tab) => (
              <button
                key={tab.value}
                onClick={() => setActiveTab(tab.value)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition cursor-pointer ${
                  activeTab === tab.value
                    ? "bg-indigo-600 text-white shadow"
                    : "bg-white border border-gray-300 text-gray-700 hover:bg-gray-100"
                }`}
              >
                {tab.label} ({counts[tab.value as keyof typeof counts] || 0})
              </button>
            ))}
          </div>

          {/* CONTENT */}
          {loading ? (
            <div className="text-center py-10 text-xl text-gray-600">
              Loading interviews…
            </div>
          ) : interviews.length === 0 ? (
            <p className="text-center py-10 text-gray-500 text-lg">
              No interviews scheduled yet.
            </p>
          ) : (
            <>
              <div className="flex flex-col gap-6">
                {interviews.map((i) => {
                  const profile = i.candidate?.profile;
                  const fullName = profile
                    ? `${profile.firstName} ${profile.lastName}`
                    : "Unknown Candidate";

                  return (
                    <div
                      key={i.id}
                      className="p-5 border rounded-xl shadow bg-white"
                    >
                      {/* HEADER */}
                      <div className="flex flex-col sm:flex-row justify-between gap-4">
                        <div>
                          <h2 className="text-lg font-semibold text-indigo-700">
                            {fullName}
                          </h2>

                          <p className="text-sm text-gray-700">
                            {i.job?.title} @ {i.job?.companyName}
                          </p>

                          {i.job?.location && (
                            <p className="text-sm text-gray-700">
                              {i.job.location}
                            </p>
                          )}

                          <div className="mt-3 flex items-center justify-between">
                            <div className="text-sm text-gray-700">
                              <span className="font-medium">Interview:</span>{" "}
                              {new Date(i.scheduledAt).toLocaleString()}
                            </div>
                          </div>

                          <div className="mt-1 text-sm text-gray-700">
                            <span
                              className={`px-3 py-1 rounded-full text-xs font-semibold capitalize ${statusBadge(
                                i.status
                              )}`}
                            >
                              {i.status}
                            </span>
                          </div>

                          <div className="mt-1 text-sm text-gray-700">
                            <span className="font-medium">Duration:</span>{" "}
                            {i.durationMinutes} mins
                          </div>

                          {i.notes && (
                            <p className="mt-2 text-sm text-gray-700">
                              <span className="font-medium">Notes:</span>{" "}
                              {i.notes}
                            </p>
                          )}
                        </div>

                        <div className="flex flex-col items-end gap-3">
                          <button
                            onClick={() =>
                              router.push(
                                `/recruiter/candidates/${i.candidateId}`
                              )
                            }
                            className="px-4 py-2 text-sm rounded-lg border bg-gray-100 text-gray-800 hover:bg-gray-200 cursor-pointer"
                          >
                            View Profile
                          </button>

                          {i.meetingLink && (
                            <a
                              href={i.meetingLink}
                              target="_blank"
                              className="text-indigo-600 text-sm flex items-center gap-1 underline cursor-pointer"
                            >
                              Join Meeting <FiExternalLink size={14} />
                            </a>
                          )}
                        </div>
                      </div>

                      {/* ACTIONS */}
                      <div className="flex flex-wrap gap-2 mt-4">
                        {profile?.resumeUrl && (
                          <a
                            href={profile.resumeUrl}
                            target="_blank"
                            className="px-4 py-2 text-sm rounded-lg cursor-pointer border bg-indigo-50 text-indigo-600 hover:bg-indigo-100 cursor-pointer flex items-center gap-1"
                          >
                            Resume <FiExternalLink size={14} />
                          </a>
                        )}

                        {i.status === "scheduled" && (
                          <>
                            <button
                              onClick={() =>
                                updateInterviewStatus(i.id, "completed")
                              }
                              className="px-4 py-2 text-sm rounded-lg bg-green-100 text-green-700 hover:bg-green-200 cursor-pointer"
                            >
                              Mark Completed
                            </button>

                            <button
                              onClick={() =>
                                updateInterviewStatus(i.id, "cancelled")
                              }
                              className="px-4 py-2 text-sm rounded-lg bg-red-100 text-red-700 hover:bg-red-200 cursor-pointer"
                            >
                              Cancel
                            </button>

                            <button
                              onClick={() => handleReschedule(i)}
                              className="px-4 py-2 text-sm rounded-lg bg-blue-100 text-blue-700 hover:bg-blue-200 cursor-pointer"
                            >
                              Reschedule
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* PAGINATION */}
              {pagination.totalPages > 1 && (
                <div className="flex justify-center gap-4 mt-8">
                  <button
                    disabled={page === 1}
                    onClick={() => setPage((p) => p - 1)}
                    className="px-4 py-2 rounded-lg border bg-white disabled:opacity-50 cursor-pointer"
                  >
                    <FiArrowLeft />
                  </button>

                  <span className="px-4 py-2 text-sm text-gray-600">
                    Page {pagination.currentPage} of {pagination.totalPages}
                  </span>

                  <button
                    disabled={page === pagination.totalPages}
                    onClick={() => setPage((p) => p + 1)}
                    className="px-4 py-2 rounded-lg border bg-white disabled:opacity-50 cursor-pointer"
                  >
                    <FiArrowRight />
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </main>
    </ProtectedPage>
  );
}
