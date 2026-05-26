"use client";

import { useState, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import ProtectedPage from "@/components/ProtectedPage";
import { apiFetch } from "@/utils/api";

function ScheduleInterviewPageContent() {
  const params = useSearchParams();
  const router = useRouter();

  const candidateId = params.get("candidateId");
  const jobId = params.get("jobId");
  const applicationId = params.get("applicationId");

  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [duration, setDuration] = useState(30);
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!date || !time) {
      setErrorMsg("Please select date and time.");
      return;
    }

    const scheduledAt = new Date(`${date}T${time}:00`);

    const body = {
      candidateId,
      jobId: Number(jobId),
      applicationId: Number(applicationId),
      scheduledAt,
      durationMinutes: duration,
      notes,
    };

    try {
      setLoading(true);
      setErrorMsg("");
      setSuccessMsg("");

      const res = await apiFetch("interview/", {
        method: "POST",
        body: JSON.stringify(body),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.message || "Failed to schedule interview.");
      }

      setSuccessMsg("Interview scheduled successfully!");

      router.push("/recruiter/interviews");
    } catch (error: any) {
      setErrorMsg(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ProtectedPage allowedRoles={["recruiter"]}>
      <main className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-8">
        <div className="max-w-2xl mx-auto">
          {/* Heading */}
          <h1 className="text-3xl font-extrabold text-indigo-700 mb-6">
            Schedule Interview
          </h1>

          {/* Card */}
          <div className="bg-white p-6 rounded-2xl shadow-lg border">
            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Date */}
              <div>
                <label className="block mb-1 text-sm font-medium text-gray-700">
                  Date
                </label>
                <input
                  type="date"
                  className="w-full border rounded-lg px-3 py-2 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  value={date}
                  min={new Date().toISOString().split("T")[0]}
                  onChange={(e) => setDate(e.target.value)}
                />
              </div>

              {/* Time */}
              <div>
                <label className="block mb-1 text-sm font-medium text-gray-700">
                  Time
                </label>
                <input
                  type="time"
                  className="w-full border rounded-lg px-3 py-2 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                />
              </div>

              {/* Duration */}
              <div>
                <label className="block mb-1 text-sm font-medium text-gray-700">
                  Duration (minutes)
                </label>
                <input
                  type="number"
                  min={15}
                  max={120}
                  className="w-full border rounded-lg px-3 py-2 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  value={duration}
                  onChange={(e) => setDuration(Number(e.target.value))}
                />
              </div>

              {/* Notes */}
              <div>
                <label className="block mb-1 text-sm font-medium text-gray-700">
                  Notes (optional)
                </label>
                <textarea
                  rows={3}
                  className="w-full border rounded-lg px-3 py-2 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  placeholder="Any special instructions..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
              </div>

              {/* Error */}
              {errorMsg && (
                <div className="text-red-600 text-sm">{errorMsg}</div>
              )}

              {/* Success */}
              {successMsg && (
                <div className="text-green-600 text-sm">{successMsg}</div>
              )}

              {/* Submit */}
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-indigo-600 text-white py-2 rounded-lg font-medium hover:bg-indigo-700 transition disabled:opacity-50 cursor-pointer"
              >
                {loading ? "Scheduling..." : "Schedule Interview"}
              </button>
            </form>
          </div>
        </div>
      </main>
    </ProtectedPage>
  );
}

export default function ScheduleInterviewPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-8 flex items-center justify-center">
          <p className="text-gray-600 text-lg">Loading...</p>
        </div>
      }
    >
      <ScheduleInterviewPageContent />
    </Suspense>
  );
}
