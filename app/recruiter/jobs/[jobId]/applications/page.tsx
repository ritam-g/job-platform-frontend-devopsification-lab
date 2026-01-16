"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import ProtectedPage from "@/components/ProtectedPage";
import { apiFetch } from "@/utils/api";
import ApplicantCard from "@/components/recruiter/ApplicantCard";

interface Job {
  title: string;
  companyName: string;
  location: string;
}

interface Application {
  id: number;
  status: string;
  appliedDate: string;
  candidateId: string;
  jobId: number;
  job?: Job;
}

const TABS = [
  { label: "Applied", value: "applied" },
  { label: "Shortlisted", value: "shortlisted" },
  { label: "Rejected", value: "rejected" },
];

export default function JobApplicantsPage() {
  const { jobId }: any = useParams();

  const [applications, setApplications] = useState<Application[]>([]);
  const [jobTitle, setJobTitle] = useState("");
  const [loading, setLoading] = useState(true);

  const [activeTab, setActiveTab] = useState("applied");

  const [counts, setCounts] = useState({
    applied: 0,
    shortlisted: 0,
    rejected: 0,
  });

  // pagination
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const limit = 10;

  const fetchApplicants = async (status = activeTab, pageNumber = page) => {
    try {
      setLoading(true);

      const res = await apiFetch(
        `application/job/${jobId}?status=${status}&page=${pageNumber}&limit=${limit}`,
        { method: "GET" }
      );

      const data = await res.json();

      const apps: Application[] = data.applications || [];
      setApplications(apps);

      if (apps.length > 0) {
        setJobTitle(apps[0].job?.title || "");
      }

      setTotalPages(data.pagination?.totalPages || 1);

      if (data.counts) {
        setCounts(data.counts);
      }

      setLoading(false);
    } catch (err) {
      console.error("Error fetching applicants:", err);
      setApplications([]);
      setLoading(false);
    }
  };

  // initial + tab change
  useEffect(() => {
    setPage(1);
    fetchApplicants(activeTab, 1);
  }, [activeTab]);

  const updateStatus = async (appId: number, status: string) => {
  try {
    await apiFetch(`application/${appId}`, {
      method: "PUT",
      body: JSON.stringify({ status }),
    });

    // refresh only the current tab & page
    fetchApplicants(activeTab, page);
  } catch (error) {
    console.error("Failed to update application status", error);
  }
};

  return (
    <ProtectedPage allowedRoles={["recruiter"]}>
      <main className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-8">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-3xl font-extrabold text-indigo-700 mb-6">
            Applicants for {jobTitle || "Job"}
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
                      : "bg-white border border-gray-300 text-gray-600 hover:bg-gray-100"
                  }`}
                >
                  {tab.label} ({counts[tab.value as keyof typeof counts] || 0})
                </button>
            ))}
          </div>

          {/* CONTENT */}
          {loading ? (
            <div className="text-center py-10 text-xl text-gray-600">
              Loading applicants…
            </div>
          ) : applications.length === 0 ? (
            <p className="text-center py-10 text-gray-500 text-lg">
              No candidates in this stage.
            </p>
          ) : (
            <>
              <div className="flex flex-col gap-6">
                {applications.map((app) => (
                  <ApplicantCard
                    key={app.id}
                    application={app}
                    onStatusChange={updateStatus}
                  />
                ))}
              </div>

              {/* PAGINATION */}
              {totalPages > 1 && (
                <div className="flex justify-center gap-4 mt-8">
                  <button
                    disabled={page === 1}
                    onClick={() => {
                      const prev = page - 1;
                      setPage(prev);
                      fetchApplicants(activeTab, prev);
                    }}
                    className="px-4 py-2 rounded-lg border bg-white disabled:opacity-50"
                  >
                    Previous
                  </button>

                  <span className="px-4 py-2 text-sm text-gray-600">
                    Page {page} of {totalPages}
                  </span>

                  <button
                    disabled={page === totalPages}
                    onClick={() => {
                      const next = page + 1;
                      setPage(next);
                      fetchApplicants(activeTab, next);
                    }}
                    className="px-4 py-2 rounded-lg border bg-white disabled:opacity-50"
                  >
                    Next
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
