"use client";

import {
  loginFailure,
  loginStart,
  loginSuccess,
} from "@/redux/slices/authSlice";
import { RootState } from "@/redux/store";
import { useRouter } from "next/navigation";
import { ChangeEvent, FormEvent, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { apiFetch } from "../../utils/api";
import ProtectedAuthPage from "@/components/ProtectedAuthPage";

interface LoginForm {
  identifier: string;
  password: string;
}

export default function LoginPage() {
  const router = useRouter();
  const loading = useSelector((state: RootState) => state.auth.loading);
  const error = useSelector((state: RootState) => state.auth.error);
  const dispatch = useDispatch();

  const [form, setForm] = useState<LoginForm>({
    identifier: "",
    password: "",
  });

  const [errors, setErrors] = useState<Partial<LoginForm>>({});
  const [showPassword, setShowPassword] = useState(false);

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    setErrors((prev) => ({ ...prev, [e.target.name]: undefined }));
  };

  const validateForm = (): boolean => {
    const newErrors: Partial<LoginForm> = {};

    if (!form.identifier.trim()) {
      newErrors.identifier = "Username or email is required";
    }
    if (!form.password.trim()) {
      newErrors.password = "Password is required";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    dispatch(loginStart());

    try {
      const response = await apiFetch("user/login", {
        method: "POST",
        body: JSON.stringify({
          name: form.identifier,
          email: form.identifier,
          password: form.password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        dispatch(loginFailure(data.message || "Login Failed"));
        return;
      }

      dispatch(loginSuccess({ user: data.loggedInUser }));

      if (data.loggedInUser.role === "candidate") {
        router.push("/candidate/dashboard");
      } else if (data.loggedInUser.role === "recruiter") {
        router.push("/recruiter/dashboard");
      } else {
        router.push("/dashboard");
      }
    } catch (error) {
      dispatch(loginFailure("Network error, please try again"));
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
        }

        .auth-card {
          background: #ffffff;
          border-radius: 20px;
          box-shadow: 0 8px 40px rgba(79,70,229,0.12), 0 2px 8px rgba(0,0,0,0.06);
          padding: 2.5rem 2rem;
          width: 100%;
          max-width: 420px;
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
          margin: 0 0 1.75rem;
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
          margin-bottom: 1.1rem;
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
        .field-forgot {
          font-size: 0.8rem;
          color: #4f46e5;
          font-weight: 500;
          cursor: pointer;
          background: none;
          border: none;
          padding: 0;
        }
        .field-forgot:hover { text-decoration: underline; }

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

        /* password toggle padding */
        .auth-input.pw { padding-right: 2.8rem; }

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
          margin: 1.5rem 0;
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
          margin-top: 1.5rem;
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
                <circle cx="12" cy="12" r="10"/><path d="M12 8v4l3 3"/>
              </svg>
              AI-powered matching
            </span>
          </div>
        </aside>

        {/* ── Right form side ── */}
        <div className="auth-form-side">
          <div className="auth-card">
            <h1 className="auth-card-title">Welcome back</h1>
            <p className="auth-card-subtitle">Find your next opportunity</p>

            {error && (
              <div className="auth-error" role="alert">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate>
              {/* Username / Email */}
              <div className="field-group">
                <div className="field-header">
                  <label htmlFor="identifier" className="field-label">
                    Username or Email
                  </label>
                </div>
                <div className="input-wrapper">
                  <span className="input-icon">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <rect x="2" y="4" width="20" height="16" rx="2"/>
                      <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>
                    </svg>
                  </span>
                  <input
                    id="identifier"
                    name="identifier"
                    type="text"
                    value={form.identifier}
                    onChange={handleChange}
                    className={`auth-input${errors.identifier ? " has-error" : ""}`}
                    placeholder="name@company.com"
                    disabled={!!loading}
                    autoComplete="username"
                  />
                </div>
                {errors.identifier && (
                  <p className="field-error">{errors.identifier}</p>
                )}
              </div>

              {/* Password */}
              <div className="field-group">
                <div className="field-header">
                  <label htmlFor="password" className="field-label">
                    Password
                  </label>
                  <button type="button" className="field-forgot" tabIndex={-1}>
                    Forgot?
                  </button>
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
                    placeholder="••••••••"
                    disabled={!!loading}
                    autoComplete="current-password"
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
                {errors.password && (
                  <p className="field-error">{errors.password}</p>
                )}
              </div>

              <button
                type="submit"
                disabled={!!loading}
                className="btn-primary"
              >
                {loading ? (
                  <>
                    <span className="spinner" aria-hidden="true" />
                    Signing in…
                  </>
                ) : (
                  <>
                    Sign In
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
              Don&apos;t have an account?{" "}
              <button
                type="button"
                disabled={!!loading}
                onClick={() => router.push("/register")}
              >
                Sign up
              </button>
            </p>
          </div>
        </div>
      </div>
    </ProtectedAuthPage>
  );
}
