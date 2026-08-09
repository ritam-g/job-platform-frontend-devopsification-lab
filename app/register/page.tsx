"use client";

import { useRouter } from "next/navigation";
import { ChangeEvent, FormEvent, useState } from "react";
import { apiFetch } from "../../utils/api";
import ProtectedAuthPage from "@/components/ProtectedAuthPage";

interface RegisterForm {
  name: string;
  email: string;
  password: string;
  role: "candidate" | "recruiter" | "";
}

interface RegisterErrors {
  name?: string;
  email?: string;
  password?: string;
  role?: string;
}

export default function RegisterPage() {
  const router = useRouter();

  const [form, setForm] = useState<RegisterForm>({
    name: "",
    email: "",
    password: "",
    role: "",
  });

  const [errors, setErrors] = useState<RegisterErrors>({});
  const [apiError, setApiError] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [showPassword, setShowPassword] = useState(false);

  const validateEmail = (email: string) =>
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  const handleChange = (
    e: ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    setErrors((prev) => ({ ...prev, [e.target.name]: undefined }));
    setApiError(null);
  };

  const validateForm = (): boolean => {
    const newErrors: RegisterErrors = {};

    if (!form.name.trim()) newErrors.name = "Name is required";
    if (!form.email.trim()) newErrors.email = "Email is required";
    else if (!validateEmail(form.email))
      newErrors.email = "Invalid email address";
    if (!form.password.trim()) newErrors.password = "Password is required";
    else if (form.password.length < 6)
      newErrors.password = "Password must be at least 6 characters";

    if (!form.role) newErrors.role = "Please select a role";

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    setLoading(true);
    setApiError(null);

    try {
      const response = await apiFetch("user/register", {
        method: "POST",
        body: JSON.stringify(form),
      });

      const data = await response.json();

      if (!response.ok) {
        setApiError(data.message || "Registration failed");
      } else {
        router.push("/login");
      }
    } catch (error) {
      setApiError(`Network error: ${error}, please try again`);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = () => {
    window.location.href = "/api/auth/google";
  };

  return (
    <ProtectedAuthPage>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');

        .auth-root {
          min-height: 100vh;
          display: flex;
          font-family: 'Inter', sans-serif;
          background: #f0f0ff;
        }

        /* ── Left decorative panel ── */
        .auth-panel {
          display: none;
          flex-direction: column;
          justify-content: space-between;
          padding: 2.5rem;
          background: linear-gradient(145deg, #7c6fe0 0%, #4338ca 45%, #2d23a8 100%);
          position: relative;
          overflow: hidden;
        }
        @media (min-width: 768px) {
          .auth-panel { display: flex; width: 42%; }
        }

        .auth-panel::before {
          content: '';
          position: absolute;
          top: -80px; left: -80px;
          width: 320px; height: 320px;
          border-radius: 50%;
          background: rgba(255,255,255,0.07);
          pointer-events: none;
        }
        .auth-panel::after {
          content: '';
          position: absolute;
          bottom: -60px; right: -60px;
          width: 260px; height: 260px;
          border-radius: 50%;
          background: rgba(255,255,255,0.05);
          pointer-events: none;
        }

        .panel-brand {
          display: flex;
          align-items: center;
          gap: 0.75rem;
        }
        .panel-brand-icon {
          width: 2.5rem; height: 2.5rem;
          background: rgba(255,255,255,0.2);
          border-radius: 10px;
          display: flex; align-items: center; justify-content: center;
        }
        .panel-brand-name {
          color: #fff;
          font-weight: 700;
          font-size: 1rem;
          letter-spacing: -0.01em;
        }

        .panel-footer p {
          color: rgba(255,255,255,0.9);
          font-weight: 600;
          font-size: 1.1rem;
          line-height: 1.5;
          margin: 0 0 1.25rem;
        }
        .panel-badge {
          display: inline-flex;
          align-items: center;
          gap: 0.4rem;
          color: rgba(255,255,255,0.75);
          font-size: 0.85rem;
        }

        /* ── Right form panel ── */
        .auth-form-side {
          flex: 1;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 2rem 1.25rem;
          background: #eeeeff;
          overflow-y: auto;
        }

        .auth-card {
          background: #ffffff;
          border-radius: 20px;
          box-shadow: 0 8px 40px rgba(79,70,229,0.12), 0 2px 8px rgba(0,0,0,0.06);
          padding: 2.25rem 2rem;
          width: 100%;
          max-width: 440px;
          margin: 1.5rem 0;
        }

        .auth-card-title {
          font-size: 1.4rem;
          font-weight: 800;
          color: #1e1b4b;
          margin: 0 0 0.3rem;
          letter-spacing: -0.02em;
        }
        .auth-card-subtitle {
          font-size: 0.9rem;
          color: #4f46e5;
          font-weight: 500;
          margin: 0 0 1.5rem;
        }

        /* ── Error banner ── */
        .auth-error {
          background: #fef2f2;
          border: 1px solid #fecaca;
          color: #b91c1c;
          border-radius: 10px;
          padding: 0.65rem 1rem;
          font-size: 0.875rem;
          margin-bottom: 1.25rem;
        }

        /* ── Field ── */
        .field-group {
          margin-bottom: 1rem;
        }
        .field-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 0.4rem;
        }
        .field-label {
          font-size: 0.85rem;
          font-weight: 600;
          color: #374151;
        }

        .input-wrapper {
          position: relative;
          display: flex;
          align-items: center;
        }
        .input-icon {
          position: absolute;
          left: 0.85rem;
          color: #9ca3af;
          pointer-events: none;
          display: flex;
          align-items: center;
        }
        .input-toggle {
          position: absolute;
          right: 0.85rem;
          background: none;
          border: none;
          padding: 0;
          cursor: pointer;
          color: #9ca3af;
          display: flex;
          align-items: center;
        }
        .input-toggle:hover { color: #4f46e5; }

        .auth-input {
          width: 100%;
          min-height: 48px;
          padding: 0 1rem 0 2.6rem;
          border: 1.5px solid #e5e7eb;
          border-radius: 10px;
          font-size: 0.9rem;
          color: #111827;
          background: #fff;
          outline: none;
          transition: border-color 0.2s, box-shadow 0.2s;
          box-sizing: border-box;
          font-family: 'Inter', sans-serif;
        }
        .auth-input:focus {
          border-color: #4f46e5;
          box-shadow: 0 0 0 3px rgba(79,70,229,0.12);
        }
        .auth-input.has-error {
          border-color: #ef4444;
          box-shadow: 0 0 0 3px rgba(239,68,68,0.1);
        }
        .auth-input:disabled { background: #f9fafb; cursor: not-allowed; opacity: 0.7; }
        .auth-input.pw { padding-right: 2.8rem; }

        /* Select overrides */
        .auth-select {
          width: 100%;
          min-height: 48px;
          padding: 0 1rem 0 2.6rem;
          border: 1.5px solid #e5e7eb;
          border-radius: 10px;
          font-size: 0.9rem;
          color: #111827;
          background: #fff;
          outline: none;
          appearance: none;
          -webkit-appearance: none;
          transition: border-color 0.2s, box-shadow 0.2s;
          box-sizing: border-box;
          font-family: 'Inter', sans-serif;
          cursor: pointer;
        }
        .auth-select:focus {
          border-color: #4f46e5;
          box-shadow: 0 0 0 3px rgba(79,70,229,0.12);
        }
        .auth-select.has-error {
          border-color: #ef4444;
          box-shadow: 0 0 0 3px rgba(239,68,68,0.1);
        }
        .auth-select:disabled { background: #f9fafb; cursor: not-allowed; opacity: 0.7; }

        .select-chevron {
          position: absolute;
          right: 0.85rem;
          pointer-events: none;
          color: #9ca3af;
          display: flex; align-items: center;
        }

        /* Role toggle pills */
        .role-toggle {
          display: flex;
          gap: 0.5rem;
          margin-top: 0.15rem;
        }
        .role-pill {
          flex: 1;
          min-height: 48px;
          border: 1.5px solid #e5e7eb;
          border-radius: 10px;
          background: #fff;
          color: #6b7280;
          font-size: 0.875rem;
          font-weight: 600;
          cursor: pointer;
          font-family: 'Inter', sans-serif;
          transition: all 0.18s;
          display: flex; align-items: center; justify-content: center; gap: 0.4rem;
        }
        .role-pill:hover:not(:disabled):not(.active) {
          border-color: #a5b4fc;
          color: #4f46e5;
          background: #f5f3ff;
        }
        .role-pill.active {
          border-color: #4f46e5;
          background: #eef2ff;
          color: #4338ca;
          box-shadow: 0 0 0 3px rgba(79,70,229,0.12);
        }
        .role-pill:disabled { opacity: 0.6; cursor: not-allowed; }
        .role-pill.error { border-color: #ef4444; }

        .field-error {
          font-size: 0.78rem;
          color: #ef4444;
          margin-top: 0.3rem;
        }

        /* ── Primary button ── */
        .btn-primary {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.5rem;
          width: 100%;
          min-height: 48px;
          background: #4338ca;
          color: #fff;
          font-weight: 700;
          font-size: 0.95rem;
          border: none;
          border-radius: 50px;
          cursor: pointer;
          transition: background 0.2s, transform 0.15s, box-shadow 0.2s;
          font-family: 'Inter', sans-serif;
          box-shadow: 0 4px 14px rgba(67,56,202,0.35);
          margin-top: 0.5rem;
        }
        .btn-primary:hover:not(:disabled) {
          background: #3730a3;
          box-shadow: 0 6px 20px rgba(67,56,202,0.45);
          transform: translateY(-1px);
        }
        .btn-primary:active:not(:disabled) { transform: translateY(0); }
        .btn-primary:disabled { opacity: 0.6; cursor: not-allowed; transform: none; }

        /* ── OR divider ── */
        .or-divider {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          margin: 1.4rem 0;
          color: #9ca3af;
          font-size: 0.8rem;
          font-weight: 600;
          letter-spacing: 0.05em;
        }
        .or-divider::before,
        .or-divider::after {
          content: '';
          flex: 1;
          height: 1px;
          background: #e5e7eb;
        }

        /* ── Google button ── */
        .btn-google {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.6rem;
          width: 100%;
          min-height: 48px;
          background: #fff;
          border: 1.5px solid #e5e7eb;
          border-radius: 50px;
          color: #374151;
          font-size: 0.9rem;
          font-weight: 600;
          cursor: pointer;
          font-family: 'Inter', sans-serif;
          transition: background 0.2s, border-color 0.2s, box-shadow 0.2s, transform 0.15s;
          box-shadow: 0 1px 4px rgba(0,0,0,0.06);
        }
        .btn-google:hover:not(:disabled) {
          background: #f9f9ff;
          border-color: #4f46e5;
          box-shadow: 0 3px 10px rgba(79,70,229,0.12);
          transform: translateY(-1px);
        }
        .btn-google:disabled { opacity: 0.6; cursor: not-allowed; }

        /* ── Cross-link ── */
        .auth-crosslink {
          text-align: center;
          margin-top: 1.4rem;
          font-size: 0.875rem;
          color: #6b7280;
        }
        .auth-crosslink button {
          background: none;
          border: none;
          color: #4f46e5;
          font-weight: 600;
          cursor: pointer;
          font-family: 'Inter', sans-serif;
          font-size: 0.875rem;
          padding: 0;
        }
        .auth-crosslink button:hover { text-decoration: underline; }

        /* ── Loading spinner ── */
        @keyframes spin { to { transform: rotate(360deg); } }
        .spinner {
          width: 16px; height: 16px;
          border: 2px solid rgba(255,255,255,0.4);
          border-top-color: #fff;
          border-radius: 50%;
          animation: spin 0.7s linear infinite;
          flex-shrink: 0;
        }
      `}</style>

      <div className="auth-root">
        {/* ── Left decorative panel ── */}
        <aside className="auth-panel">
          <div className="panel-brand">
            <div className="panel-brand-icon">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="2" y="7" width="20" height="14" rx="2"/>
                <path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"/>
              </svg>
            </div>
            <span className="panel-brand-name">Smart Job Platform</span>
          </div>
          <div className="panel-footer">
            <p>Smart Hiring.<br />Simple Job Searching.</p>
            <span className="panel-badge">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
              </svg>
              Trusted by 500+ recruiters
            </span>
          </div>
        </aside>

        {/* ── Right form side ── */}
        <div className="auth-form-side">
          <div className="auth-card">
            <h1 className="auth-card-title">Create an Account</h1>
            <p className="auth-card-subtitle">Join thousands of job seekers &amp; recruiters</p>

            {apiError && (
              <div className="auth-error" role="alert">
                {apiError}
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate>
              {/* Full Name */}
              <div className="field-group">
                <div className="field-header">
                  <label htmlFor="name" className="field-label">Full Name</label>
                </div>
                <div className="input-wrapper">
                  <span className="input-icon">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
                      <circle cx="12" cy="7" r="4"/>
                    </svg>
                  </span>
                  <input
                    id="name"
                    name="name"
                    type="text"
                    value={form.name}
                    onChange={handleChange}
                    className={`auth-input${errors.name ? " has-error" : ""}`}
                    placeholder="Your full name"
                    disabled={loading}
                    autoComplete="name"
                  />
                </div>
                {errors.name && <p className="field-error">{errors.name}</p>}
              </div>

              {/* Email */}
              <div className="field-group">
                <div className="field-header">
                  <label htmlFor="email" className="field-label">Email Address</label>
                </div>
                <div className="input-wrapper">
                  <span className="input-icon">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <rect x="2" y="4" width="20" height="16" rx="2"/>
                      <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>
                    </svg>
                  </span>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    value={form.email}
                    onChange={handleChange}
                    className={`auth-input${errors.email ? " has-error" : ""}`}
                    placeholder="you@example.com"
                    disabled={loading}
                    autoComplete="email"
                  />
                </div>
                {errors.email && <p className="field-error">{errors.email}</p>}
              </div>

              {/* Password */}
              <div className="field-group">
                <div className="field-header">
                  <label htmlFor="password" className="field-label">Password</label>
                </div>
                <div className="input-wrapper">
                  <span className="input-icon">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <rect x="3" y="11" width="18" height="11" rx="2"/>
                      <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
                    </svg>
                  </span>
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    value={form.password}
                    onChange={handleChange}
                    className={`auth-input pw${errors.password ? " has-error" : ""}`}
                    placeholder="Min. 6 characters"
                    disabled={loading}
                    autoComplete="new-password"
                  />
                  <button
                    type="button"
                    className="input-toggle"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    tabIndex={-1}
                  >
                    {showPassword ? (
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/>
                        <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/>
                        <line x1="1" y1="1" x2="23" y2="23"/>
                      </svg>
                    ) : (
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                        <circle cx="12" cy="12" r="3"/>
                      </svg>
                    )}
                  </button>
                </div>
                {errors.password && <p className="field-error">{errors.password}</p>}
              </div>

              {/* Role — segmented toggle (same underlying state: "candidate" | "recruiter") */}
              <div className="field-group">
                <div className="field-header">
                  <label className="field-label">I am a…</label>
                </div>
                {/*
                  Hidden native <select> keeps the same name="role" and onChange wiring
                  intact for the handleChange function and form submission payload.
                  The visible pill buttons simply set the same state via handleChange
                  by dispatching a synthetic-style call.
                */}
                <select
                  id="role"
                  name="role"
                  value={form.role}
                  onChange={handleChange}
                  disabled={loading}
                  aria-hidden="true"
                  style={{ position: 'absolute', opacity: 0, pointerEvents: 'none', width: 0, height: 0 }}
                >
                  <option value="">Select Role</option>
                  <option value="candidate">Candidate</option>
                  <option value="recruiter">Recruiter</option>
                </select>
                <div className="role-toggle" role="group" aria-label="Select your role">
                  {(["candidate", "recruiter"] as const).map((r) => (
                    <button
                      key={r}
                      type="button"
                      disabled={loading}
                      onClick={() => {
                        // Fires the same handleChange path by replicating the event shape
                        handleChange({
                          target: { name: "role", value: r },
                        } as ChangeEvent<HTMLSelectElement>);
                      }}
                      className={`role-pill${form.role === r ? " active" : ""}${errors.role && form.role !== r ? " error" : ""}`}
                      aria-pressed={form.role === r}
                    >
                      {r === "candidate" ? (
                        <>
                          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
                            <circle cx="12" cy="7" r="4"/>
                          </svg>
                          Candidate
                        </>
                      ) : (
                        <>
                          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <rect x="2" y="7" width="20" height="14" rx="2"/>
                            <path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"/>
                          </svg>
                          Recruiter
                        </>
                      )}
                    </button>
                  ))}
                </div>
                {errors.role && <p className="field-error">{errors.role}</p>}
              </div>

              <button
                type="submit"
                disabled={loading}
                className="btn-primary"
              >
                {loading ? (
                  <>
                    <span className="spinner" aria-hidden="true" />
                    Creating account…
                  </>
                ) : (
                  <>
                    Create Account
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M5 12h14M12 5l7 7-7 7"/>
                    </svg>
                  </>
                )}
              </button>
            </form>

            <div className="or-divider">OR</div>

            <button
              onClick={handleGoogleLogin}
              disabled={!!loading}
              className="btn-google"
              type="button"
            >
              <img
                src="https://developers.google.com/identity/images/g-logo.png"
                alt="Google"
                style={{ width: 20, height: 20, flexShrink: 0 }}
              />
              Continue with Google
            </button>

            <p className="auth-crosslink">
              Already have an account?{" "}
              <button
                type="button"
                disabled={loading}
                onClick={() => router.push("/login")}
              >
                Login here
              </button>
            </p>
          </div>
        </div>
      </div>
    </ProtectedAuthPage>
  );
}
