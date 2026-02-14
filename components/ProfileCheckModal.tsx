"use client";

import { useRouter } from "next/navigation";

interface Props {
  open: boolean;
}

export default function ProfileCheckModal({ open }: Props) {
  const router = useRouter();

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/40 flex items-start justify-center">
      <div className="bg-white rounded-xl shadow-xl p-8 max-w-md w-full mx-4 mt-16">
        <h2 className="text-2xl font-extrabold text-indigo-700 mb-3">
          Complete Your Profile
        </h2>

        <p className="text-gray-600 mb-6 leading-relaxed">
          To apply for jobs and get shortlisted by recruiters, you need to
          complete your candidate profile first.
        </p>

        <div className="flex justify-end gap-3">
          <button
            onClick={() => router.push("/candidate/profile/create")}
            className="px-5 py-2 bg-indigo-600 text-white font-semibold rounded-lg hover:bg-indigo-700 cursor-pointer"
          >
            Create Profile
          </button>
        </div>
      </div>
    </div>
  );
}
