"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { FiLoader } from "react-icons/fi";
import ProtectedPage from "@/components/ProtectedPage";
import { apiFetch } from "@/utils/api";

export default function CreateProfilePage() {
  const router = useRouter();

  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    bio: "",
    skills: "",
    location: "",
  });

  const [resume, setResume] = useState<File | null>(null);
  const [errors, setErrors] = useState<any>({});
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const validate = () => {
    const newErrors: any = {};

    if (!form.firstName.trim()) newErrors.firstName = "First name is required";
    if (!form.lastName.trim()) newErrors.lastName = "Last name is required";
    if (!form.bio.trim()) newErrors.bio = "Bio is required";
    if (!form.skills.trim()) newErrors.skills = "Skills are required";
    if (!form.location.trim()) newErrors.location = "Location is required";
    if (!resume) newErrors.resume = "Resume is required";

    return newErrors;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const validationErrors = validate();
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) return;

    try {
      setSubmitting(true);

      const formData = new FormData();
      formData.append("firstName", form.firstName);
      formData.append("lastName", form.lastName);
      formData.append("bio", form.bio);
      formData.append("skills", form.skills);
      formData.append("location", form.location);
      formData.append("resume", resume as File);

      const res = await apiFetch("user/profile/", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();

      if (!res.ok) {
        setSubmitting(false);
        setErrors({ api: data.message || "Failed to create profile" });
        return;
      }

      router.push("/candidate/dashboard");
    } catch (err) {
      setSubmitting(false);
      setErrors({ api: "Something went wrong. Try again!" });
    }
  };

  return (
    <ProtectedPage allowedRoles={["candidate"]}>
      <main className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-6 md:p-10">
        <div className="max-w-3xl mx-auto bg-white shadow-lg rounded-xl p-8 border border-gray-200">
          <h1 className="text-3xl font-extrabold text-indigo-700 mb-8">
            Create Your Profile
          </h1>

          {errors.api && (
            <p className="mb-4 text-red-600 bg-red-100 p-3 rounded-lg">
              {errors.api}
            </p>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* First Name */}
            <div>
              <label className="text-gray-700 font-semibold">First Name</label>
              <input
                type="text"
                name="firstName"
                value={form.firstName}
                onChange={handleChange}
                className="w-full px-4 py-2 border rounded-lg mt-1 text-gray-700"
              />
              {errors.firstName && (
                <p className="text-red-600 text-sm">{errors.firstName}</p>
              )}
            </div>

            {/* Last Name */}
            <div>
              <label className="text-gray-700 font-semibold">Last Name</label>
              <input
                type="text"
                name="lastName"
                value={form.lastName}
                onChange={handleChange}
                className="w-full px-4 py-2 border rounded-lg mt-1 text-gray-700"
              />
              {errors.lastName && (
                <p className="text-red-600 text-sm">{errors.lastName}</p>
              )}
            </div>

            {/* Bio */}
            <div>
              <label className="text-gray-700 font-semibold">Bio</label>
              <textarea
                name="bio"
                rows={4}
                value={form.bio}
                onChange={handleChange}
                className="w-full px-4 py-2 border rounded-lg mt-1 text-gray-700"
              />
              {errors.bio && (
                <p className="text-red-600 text-sm">{errors.bio}</p>
              )}
            </div>

            {/* Skills */}
            <div>
              <label className="text-gray-700 font-semibold">
                Skills (comma separated)
              </label>
              <input
                type="text"
                name="skills"
                value={form.skills}
                onChange={handleChange}
                placeholder="React, Node.js, MongoDB"
                className="w-full px-4 py-2 border rounded-lg mt-1 text-gray-700"
              />
              {errors.skills && (
                <p className="text-red-600 text-sm">{errors.skills}</p>
              )}
            </div>

            {/* Location */}
            <div>
              <label className="text-gray-700 font-semibold">Location</label>
              <input
                type="text"
                name="location"
                value={form.location}
                onChange={handleChange}
                className="w-full px-4 py-2 border rounded-lg mt-1 text-gray-700"
              />
              {errors.location && (
                <p className="text-red-600 text-sm">{errors.location}</p>
              )}
            </div>

            {/* Resume Upload */}
            <div>
              <label className="text-gray-700 font-semibold">Resume</label>
              <input
                type="file"
                //accept=".pdf,.doc,.docx"
                onChange={(e) => setResume(e.target.files?.[0] || null)}
                className="w-full px-4 py-2 border rounded-lg mt-1 text-gray-700 bg-white"
              />
              {errors.resume && (
                <p className="text-red-600 text-sm">{errors.resume}</p>
              )}
            </div>

            {/* Submit */}
            <div className="flex justify-end">
              <button
                type="submit"
                disabled={submitting}
                className="px-6 py-3 bg-indigo-600 text-white font-semibold rounded-lg hover:bg-indigo-700 shadow-lg flex items-center gap-2 disabled:opacity-50 cursor-pointer"
              >
                {submitting && <FiLoader className="animate-spin" />}
                {submitting ? "Creating..." : "Create Profile"}
              </button>
            </div>
          </form>
        </div>
      </main>
    </ProtectedPage>
  );
}
