"use client";

// ─────────────────────────────────────────────────────────────────────────────
// AuthForms — shared UI for /login and /register
//
// Consumed by app/login/page.tsx (initialMode="login")
//         and app/register/page.tsx (initialMode="register")
//
// Business logic rules:
//   Login  — dispatches loginStart/loginSuccess/loginFailure via Redux;
//             reading `loading` and `error` from state.auth
//   Reg    — local useState loading + apiError (no Redux)
//   Google — window.location.href = "/api/auth/google"
//   Routes — router.push per role after login; router.push("/login") after reg
//
// Nothing below changes those contracts. Only JSX structure + CSS changes.
// ─────────────────────────────────────────────────────────────────────────────

import { loginFailure, loginStart, loginSuccess } from "@/redux/slices/authSlice";
import { RootState } from "@/redux/store";
import { apiFetch } from "@/utils/api";
import { useRouter } from "next/navigation";
import {
  ChangeEvent,
  FormEvent,
  ReactNode,
  useEffect,
  useState,
} from "react";
import { useDispatch, useSelector } from "react-redux";

// ─── Constants ────────────────────────────────────────────────────────────────

export type AuthMode = "login" | "register";

/** Unsplash photo (Scott Graham). Attribution in public/images/auth-bg.json */
const PANEL_IMAGE =
  "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1400&q=85";

// ─── Types ────────────────────────────────────────────────────────────────────

interface LoginForm {
  identifier: string;
  password: string;
}

interface RegisterForm {
  name: string;
  email: string;
  password: string;
  role: "candidate" | "recruiter" | "";
}

type LoginErrors = Partial<LoginForm>;

interface RegisterErrors {
  name?: string;
  email?: string;
  password?: string;
  role?: string;
}

// ─── Root component ───────────────────────────────────────────────────────────

export function AuthForms({ initialMode }: { initialMode: AuthMode }) {
  const router = useRouter();
  const dispatch = useDispatch();

  // Redux auth state (login)
  const reduxLoading = useSelector((s: RootState) => s.auth.loading);
  const reduxError = useSelector((s: RootState) => s.auth.error);

  // Tab state
  const [mode, setMode] = useState<AuthMode>(initialMode);
  const [exiting, setExiting] = useState(false);
  const [mounted, setMounted] = useState(false);

  // ── Login form state ────────────────────────────────────────────────────────
  const [loginForm, setLoginForm] = useState<LoginForm>({
    identifier: "",
    password: "",
  });
  const [loginErrors, setLoginErrors] = useState<LoginErrors>({});
  const [showLoginPw, setShowLoginPw] = useState(false);

  // ── Register form state ─────────────────────────────────────────────────────
  const [regForm, setRegForm] = useState<RegisterForm>({
    name: "",
    email: "",
    password: "",
    role: "",
  });
  const [regErrors, setRegErrors] = useState<RegisterErrors>({});
  const [regApiError, setRegApiError] = useState<string | null>(null);
  const [regLoading, setRegLoading] = useState(false);
  const [showRegPw, setShowRegPw] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // ── Tab switching (animated) ────────────────────────────────────────────────
  const switchMode = (next: AuthMode) => {
    if (next === mode || exiting) return;
    setExiting(true);
    setTimeout(() => {
      setMode(next);
      setExiting(false);
    }, 180);
  };

  // ── Login handlers (preserved exactly from app/login/page.tsx) ──────────────

  const handleLoginChange = (e: ChangeEvent<HTMLInputElement>) => {
    setLoginForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    setLoginErrors((prev) => ({ ...prev, [e.target.name]: undefined }));
  };

  const validateLoginForm = (): boolean => {
    const newErrors: LoginErrors = {};
    if (!loginForm.identifier.trim())
      newErrors.identifier = "Username or email is required";
    if (!loginForm.password.trim())
      newErrors.password = "Password is required";
    setLoginErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleLoginSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!validateLoginForm()) return;

    dispatch(loginStart());

    try {
      const response = await apiFetch("user/login", {
        method: "POST",
        body: JSON.stringify({
          name: loginForm.identifier,
          email: loginForm.identifier,
          password: loginForm.password,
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
    } catch {
      dispatch(loginFailure("Network error, please try again"));
    }
  };

  // ── Register handlers (preserved exactly from app/register/page.tsx) ─────────

  const validateEmail = (email: string) =>
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  const handleRegChange = (
    e: ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    setRegForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    setRegErrors((prev) => ({ ...prev, [e.target.name]: undefined }));
    setRegApiError(null);
  };

  const validateRegForm = (): boolean => {
    const newErrors: RegisterErrors = {};
    if (!regForm.name.trim()) newErrors.name = "Name is required";
    if (!regForm.email.trim()) newErrors.email = "Email is required";
    else if (!validateEmail(regForm.email))
      newErrors.email = "Invalid email address";
    if (!regForm.password.trim()) newErrors.password = "Password is required";
    else if (regForm.password.length < 6)
      newErrors.password = "Password must be at least 6 characters";
    if (!regForm.role) newErrors.role = "Please select a role";
    setRegErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleRegSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!validateRegForm()) return;

    setRegLoading(true);
    setRegApiError(null);

    try {
      const response = await apiFetch("user/register", {
        method: "POST",
        body: JSON.stringify(regForm),
      });

      const data = await response.json();

      if (!response.ok) {
        setRegApiError(data.message || "Registration failed");
      } else {
        router.push("/login");
      }
    } catch (error) {
      setRegApiError(`Network error: ${error}, please try again`);
    } finally {
      setRegLoading(false);
    }
  };

  // ── Google OAuth (shared, unchanged) ────────────────────────────────────────
  const handleGoogleLogin = () => {
    window.location.href = "/api/auth/google";
  };

  // ── Derived state ────────────────────────────────────────────────────────────
  const loginLoading = !!reduxLoading;
  const anyLoading = loginLoading || regLoading;
  const activeError = mode === "login" ? reduxError : regApiError;

  // ── Render ───────────────────────────────────────────────────────────────────
  return (
    <>
      <style>{STYLES}</style>

      <div className={`af-root${mounted ? " af-root--in" : ""}`}>
        {/* ── Left panel (photo + overlay + copy) ── */}
        <aside
          className="af-panel"
          style={{ backgroundImage: `url('${PANEL_IMAGE}')` }}
          aria-hidden="true"
        >
          <div className="af-panel__overlay" />
          <div className="af-panel__inner">
            {/* Brand */}
            <div className="af-brand">
              <div className="af-brand__icon">
                <IconBriefcase size={18} />
              </div>
              <span className="af-brand__name">Smart Job Platform</span>
            </div>

            {/* Tagline */}
            <div className="af-panel__tagline">
              <h2 className="af-panel__headline">
                Where<br />careers<br />begin.
              </h2>
              <p className="af-panel__sub">
                AI-matched opportunities for candidates and recruiters.
              </p>
              <div className="af-panel__stats">
                <PanelStat value="50k+" label="Active jobs" />
                <PanelStat value="12k+" label="Companies" />
              </div>
            </div>
          </div>
        </aside>

        {/* ── Right form side ── */}
        <div className="af-form-side">
          <div className={`af-card${exiting ? " af-card--exit" : ""}`}>

            {/* Tabs */}
            <div className="af-tabs" role="tablist" aria-label="Authentication mode">
              {(["login", "register"] as const).map((m) => (
                <button
                  key={m}
                  role="tab"
                  aria-selected={mode === m}
                  className={`af-tab${mode === m ? " af-tab--active" : ""}`}
                  onClick={() => switchMode(m)}
                  disabled={anyLoading}
                >
                  {m === "login" ? "Sign in" : "Create account"}
                </button>
              ))}
            </div>

            {/* Global error alert */}
            {activeError && (
              <div className="af-alert" role="alert">
                <IconAlert />
                <span>{activeError}</span>
              </div>
            )}

            {/* Form content — key forces re-mount animation on mode switch */}
            <div className="af-form-wrap" key={mode}>
              {mode === "login" ? (
                /* ── Login form ─────────────────────────── */
                <form onSubmit={handleLoginSubmit} noValidate>
                  <FloatField
                    id="identifier"
                    name="identifier"
                    type="text"
                    label="Username or email"
                    value={loginForm.identifier}
                    onChange={handleLoginChange}
                    error={loginErrors.identifier}
                    disabled={loginLoading}
                    autoComplete="username"
                  />

                  <FloatField
                    id="login-password"
                    name="password"
                    type={showLoginPw ? "text" : "password"}
                    label="Password"
                    value={loginForm.password}
                    onChange={handleLoginChange}
                    error={loginErrors.password}
                    disabled={loginLoading}
                    autoComplete="current-password"
                    suffix={
                      <EyeToggle
                        show={showLoginPw}
                        onToggle={() => setShowLoginPw((v) => !v)}
                      />
                    }
                  />

                  <SubmitBtn loading={loginLoading} label="Sign in" />
                </form>
              ) : (
                /* ── Register form ──────────────────────── */
                <form onSubmit={handleRegSubmit} noValidate>
                  <FloatField
                    id="name"
                    name="name"
                    type="text"
                    label="Full name"
                    value={regForm.name}
                    onChange={
                      handleRegChange as (e: ChangeEvent<HTMLInputElement>) => void
                    }
                    error={regErrors.name}
                    disabled={regLoading}
                    autoComplete="name"
                  />

                  <FloatField
                    id="email"
                    name="email"
                    type="email"
                    label="Email address"
                    value={regForm.email}
                    onChange={
                      handleRegChange as (e: ChangeEvent<HTMLInputElement>) => void
                    }
                    error={regErrors.email}
                    disabled={regLoading}
                    autoComplete="email"
                  />

                  <FloatField
                    id="reg-password"
                    name="password"
                    type={showRegPw ? "text" : "password"}
                    label="Password"
                    value={regForm.password}
                    onChange={
                      handleRegChange as (e: ChangeEvent<HTMLInputElement>) => void
                    }
                    error={regErrors.password}
                    disabled={regLoading}
                    autoComplete="new-password"
                    suffix={
                      <EyeToggle
                        show={showRegPw}
                        onToggle={() => setShowRegPw((v) => !v)}
                      />
                    }
                  />

                  {/*
                    Role field — hidden native <select> keeps same name="role"
                    and onChange wiring intact for form submission payload.
                    Visual: segmented pill toggle.
                  */}
                  <div className="af-role-field">
                    <select
                      id="role"
                      name="role"
                      value={regForm.role}
                      onChange={handleRegChange}
                      disabled={regLoading}
                      aria-hidden="true"
                      tabIndex={-1}
                      style={{
                        position: "absolute",
                        opacity: 0,
                        pointerEvents: "none",
                        width: 0,
                        height: 0,
                      }}
                    >
                      <option value="">Select Role</option>
                      <option value="candidate">Candidate</option>
                      <option value="recruiter">Recruiter</option>
                    </select>

                    <span className="af-role-field__label">I&apos;m a…</span>

                    <div
                      className="af-role-group"
                      role="group"
                      aria-label="Select your role"
                    >
                      {(["candidate", "recruiter"] as const).map((r) => (
                        <button
                          key={r}
                          type="button"
                          disabled={regLoading}
                          aria-pressed={regForm.role === r}
                          className={[
                            "af-role-pill",
                            regForm.role === r ? "af-role-pill--active" : "",
                            regErrors.role ? "af-role-pill--invalid" : "",
                          ]
                            .filter(Boolean)
                            .join(" ")}
                          onClick={() =>
                            handleRegChange({
                              target: { name: "role", value: r },
                            } as ChangeEvent<HTMLSelectElement>)
                          }
                        >
                          {r === "candidate" ? (
                            <IconUser size={15} />
                          ) : (
                            <IconBriefcase size={15} />
                          )}
                          {r.charAt(0).toUpperCase() + r.slice(1)}
                        </button>
                      ))}
                    </div>

                    {regErrors.role && (
                      <p className="af-field-error">{regErrors.role}</p>
                    )}
                  </div>

                  <SubmitBtn loading={regLoading} label="Create account" />
                </form>
              )}
            </div>

            {/* OR divider */}
            <div className="af-divider">
              <span>or</span>
            </div>

            {/* Google */}
            <button
              type="button"
              className="af-google"
              onClick={handleGoogleLogin}
              disabled={anyLoading}
            >
              <IconGoogle />
              Continue with Google
            </button>
          </div>
        </div>
      </div>
    </>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Sub-components
// ─────────────────────────────────────────────────────────────────────────────

interface FloatFieldProps {
  id: string;
  name: string;
  type: string;
  label: string;
  value: string;
  onChange: (e: ChangeEvent<HTMLInputElement>) => void;
  error?: string;
  disabled?: boolean;
  autoComplete?: string;
  suffix?: ReactNode;
}

/** Floating-label input: label lives inside, floats to top edge on focus/fill */
function FloatField({
  id,
  name,
  type,
  label,
  value,
  onChange,
  error,
  disabled,
  autoComplete,
  suffix,
}: FloatFieldProps) {
  return (
    <div className={`af-field${error ? " af-field--err" : ""}`}>
      <div className="af-field__wrap">
        {/*
          placeholder=" " (single space) is the trigger for :not(:placeholder-shown).
          When value is empty the space placeholder renders → label sits in resting pos.
          When value has content the placeholder is hidden → :not(:placeholder-shown) →
          label floats up. Works alongside :focus.
        */}
        <input
          id={id}
          name={name}
          type={type}
          value={value}
          onChange={onChange}
          disabled={disabled}
          autoComplete={autoComplete}
          placeholder=" "
          className={`af-input${suffix ? " af-input--suffix" : ""}`}
          aria-describedby={error ? `${id}-err` : undefined}
          aria-invalid={!!error}
        />
        <label htmlFor={id} className="af-label">
          {label}
        </label>
        {suffix && <div className="af-field__suffix">{suffix}</div>}
      </div>
      {error && (
        <p id={`${id}-err`} className="af-field-error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

function EyeToggle({
  show,
  onToggle,
}: {
  show: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      className="af-eye"
      onClick={onToggle}
      aria-label={show ? "Hide password" : "Show password"}
      tabIndex={-1}
    >
      {show ? <IconEyeOff /> : <IconEye />}
    </button>
  );
}

function SubmitBtn({ loading, label }: { loading: boolean; label: string }) {
  return (
    <button type="submit" disabled={loading} className="af-submit">
      {loading ? (
        <>
          <span className="af-spinner" aria-hidden="true" />
          Working…
        </>
      ) : (
        <>
          {label}
          <IconArrow />
        </>
      )}
    </button>
  );
}

function PanelStat({ value, label }: { value: string; label: string }) {
  return (
    <div className="af-stat">
      <span className="af-stat__val">{value}</span>
      <span className="af-stat__lbl">{label}</span>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Inline SVG icons (no external dependency)
// ─────────────────────────────────────────────────────────────────────────────

function IconBriefcase({ size = 20 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect x="2" y="7" width="20" height="14" rx="2" />
      <path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2" />
    </svg>
  );
}

function IconUser({ size = 16 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </svg>
  );
}

function IconEye() {
  return (
    <svg
      width="17"
      height="17"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

function IconEyeOff() {
  return (
    <svg
      width="17"
      height="17"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
      <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
      <line x1="1" y1="1" x2="23" y2="23" />
    </svg>
  );
}

function IconArrow() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M5 12h14M12 5l7 7-7 7" />
    </svg>
  );
}

function IconAlert() {
  return (
    <svg
      width="15"
      height="15"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      style={{ flexShrink: 0 }}
    >
      <circle cx="12" cy="12" r="10" />
      <line x1="12" y1="8" x2="12" y2="12" />
      <line x1="12" y1="16" x2="12.01" y2="16" />
    </svg>
  );
}

function IconGoogle() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 18 18"
      style={{ flexShrink: 0 }}
    >
      <path
        fill="#4285F4"
        d="M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844c-.209 1.125-.843 2.078-1.796 2.717v2.258h2.908C16.658 14.233 17.64 11.925 17.64 9.2z"
      />
      <path
        fill="#34A853"
        d="M9 18c2.43 0 4.467-.806 5.956-2.184l-2.908-2.258c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332A8.997 8.997 0 0 0 9 18z"
      />
      <path
        fill="#FBBC05"
        d="M3.964 10.707c-.18-.54-.282-1.117-.282-1.707s.102-1.167.282-1.707V4.961H.957A8.996 8.996 0 0 0 0 9c0 1.452.348 2.827.957 4.039l3.007-2.332z"
      />
      <path
        fill="#EA4335"
        d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0A8.997 8.997 0 0 0 .957 4.961L3.964 6.293C4.672 4.166 6.656 3.58 9 3.58z"
      />
    </svg>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Styles
// ─────────────────────────────────────────────────────────────────────────────

const STYLES = `
@import url('https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,400;9..40,500;9..40,600;9..40,700&family=Syne:wght@700;800&display=swap');

/* ── Layout ──────────────────────────────────────────────── */

.af-root {
  min-height: 100vh;
  display: flex;
  font-family: 'DM Sans', system-ui, sans-serif;
  background: #EEEEFF;
  opacity: 0;
  transition: opacity 0.35s ease;
}
.af-root--in { opacity: 1; }

/* ── Left photo panel ────────────────────────────────────── */

.af-panel {
  display: none;
  position: relative;
  background-size: cover;
  background-position: center;
  background-color: #140f38; /* fallback while image loads */
}
@media (min-width: 768px) {
  .af-panel {
    display: flex;
    width: 44%;
    min-width: 300px;
  }
}

.af-panel__overlay {
  position: absolute;
  inset: 0;
  background: linear-gradient(
    160deg,
    rgba(15, 12, 40, 0.87) 0%,
    rgba(55, 45, 160, 0.70) 52%,
    rgba(15, 12, 40, 0.90) 100%
  );
}

.af-panel__inner {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  width: 100%;
  padding: 2.5rem;
}

/* Brand */
.af-brand {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}
.af-brand__icon {
  width: 2.25rem;
  height: 2.25rem;
  background: rgba(255, 255, 255, 0.14);
  border: 1px solid rgba(255, 255, 255, 0.18);
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
}
.af-brand__name {
  font-size: 0.875rem;
  font-weight: 600;
  color: rgba(255, 255, 255, 0.88);
  letter-spacing: 0.02em;
}

/* Tagline */
.af-panel__tagline { color: #fff; }

.af-panel__headline {
  font-family: 'Syne', sans-serif;
  font-size: clamp(2.5rem, 3.8vw, 3.6rem);
  font-weight: 800;
  line-height: 1.03;
  letter-spacing: -0.035em;
  margin: 0 0 1.1rem;
  color: #fff;
}

.af-panel__sub {
  font-size: 0.9375rem;
  color: rgba(255, 255, 255, 0.58);
  line-height: 1.65;
  margin: 0 0 2rem;
  max-width: 240px;
}

.af-panel__stats {
  display: flex;
  gap: 2.25rem;
}
.af-stat__val {
  display: block;
  font-family: 'Syne', sans-serif;
  font-size: 1.5rem;
  font-weight: 700;
  color: #fff;
  letter-spacing: -0.03em;
}
.af-stat__lbl {
  display: block;
  font-size: 0.75rem;
  color: rgba(255, 255, 255, 0.45);
  margin-top: 0.1rem;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  font-weight: 500;
}

/* ── Right form side ─────────────────────────────────────── */

.af-form-side {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 2rem 1.25rem;
  overflow-y: auto;
}

/* ── Card ────────────────────────────────────────────────── */

@keyframes af-card-in {
  from { opacity: 0; transform: translateY(22px); }
  to   { opacity: 1; transform: translateY(0);    }
}
.af-card {
  background: #fff;
  border-radius: 20px;
  box-shadow:
    0 1px 2px rgba(0,0,0,0.04),
    0 4px 16px rgba(79,70,229,0.07),
    0 20px 56px rgba(79,70,229,0.09);
  padding: 2rem;
  width: 100%;
  max-width: 428px;
  margin: 1.5rem 0;
  animation: af-card-in 0.5s cubic-bezier(0.22, 1, 0.36, 1) both;
  will-change: opacity, transform;
}
.af-card--exit {
  opacity: 0;
  transform: translateY(6px);
  transition: opacity 0.18s ease, transform 0.18s ease;
}

/* ── Tabs ────────────────────────────────────────────────── */

.af-tabs {
  display: flex;
  background: #F2F2F7;
  border-radius: 10px;
  padding: 4px;
  gap: 4px;
  margin-bottom: 1.5rem;
}
.af-tab {
  flex: 1;
  height: 38px;
  border: none;
  border-radius: 7px;
  font-size: 0.875rem;
  font-weight: 600;
  color: #9CA3AF;
  background: transparent;
  cursor: pointer;
  font-family: 'DM Sans', sans-serif;
  transition: background 0.2s, color 0.2s, box-shadow 0.2s;
}
.af-tab:hover:not(:disabled):not(.af-tab--active) {
  color: #6B7280;
  background: rgba(255,255,255,0.55);
}
.af-tab--active {
  background: #fff;
  color: #111827;
  box-shadow: 0 1px 3px rgba(0,0,0,0.08), 0 0 0 1px rgba(0,0,0,0.04);
}
.af-tab:disabled { opacity: 0.5; cursor: not-allowed; }
.af-tab:focus-visible {
  outline: 2px solid #4F46E5;
  outline-offset: -2px;
}

/* ── Alert ───────────────────────────────────────────────── */

.af-alert {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.7rem 0.9rem;
  border-radius: 10px;
  font-size: 0.875rem;
  margin-bottom: 1.25rem;
  background: #FEF2F2;
  border: 1px solid #FECACA;
  color: #B91C1C;
}

/* ── Form wrap (re-animates on mode switch via key) ──────── */

@keyframes af-form-in {
  from { opacity: 0; transform: translateY(10px); }
  to   { opacity: 1; transform: translateY(0);    }
}
.af-form-wrap {
  animation: af-form-in 0.25s ease-out both;
}

/* ── Floating-label field ────────────────────────────────── */

.af-field {
  position: relative;
  margin-bottom: 1.125rem;
}
.af-field__wrap { position: relative; }

.af-input {
  display: block;
  width: 100%;
  height: 56px;
  /* top padding makes room for the floating label */
  padding: 22px 14px 8px 14px;
  border: 1.5px solid #E4E4EA;
  border-radius: 11px;
  font-size: 0.9375rem;
  font-family: 'DM Sans', sans-serif;
  color: #111827;
  background: #F7F7FA;
  outline: none;
  box-sizing: border-box;
  transition:
    border-color 0.2s ease,
    background   0.2s ease,
    box-shadow   0.2s ease;
}
.af-input--suffix { padding-right: 44px; }

.af-input:focus {
  border-color: #4F46E5;
  background: #EEF2FF;
  box-shadow: 0 0 0 3px rgba(79,70,229,0.12);
}
.af-input:disabled {
  background: #F4F4F4;
  color: #9CA3AF;
  cursor: not-allowed;
  opacity: 0.75;
}

.af-field--err .af-input {
  border-color: #EF4444;
  background: #FFF5F5;
}
.af-field--err .af-input:focus {
  box-shadow: 0 0 0 3px rgba(239,68,68,0.12);
}

/* ── Floating label ─────────────────────────────────── */

.af-label {
  position: absolute;
  left: 14px;
  top: 50%;
  transform: translateY(-50%);
  font-size: 0.9375rem;
  font-family: 'DM Sans', sans-serif;
  color: #9CA3AF;
  pointer-events: none;
  transform-origin: 0 0;
  transition:
    top       0.18s cubic-bezier(0.4, 0, 0.2, 1),
    transform 0.18s cubic-bezier(0.4, 0, 0.2, 1),
    color     0.18s;
  white-space: nowrap;
  line-height: 1;
}

/* Float up when focused OR has a value (:not(:placeholder-shown)) */
.af-input:focus        + .af-label,
.af-input:not(:placeholder-shown) + .af-label {
  top: 10px;
  transform: translateY(0) scale(0.76);
  color: #4F46E5;
  font-weight: 600;
}
.af-field--err .af-input:focus        + .af-label,
.af-field--err .af-input:not(:placeholder-shown) + .af-label {
  color: #EF4444;
}

/* Suffix slot (eye toggle) */
.af-field__suffix {
  position: absolute;
  right: 0;
  top: 0;
  height: 100%;
  display: flex;
  align-items: center;
  padding-right: 12px;
}

/* Error message */
.af-field-error {
  font-size: 0.78rem;
  color: #EF4444;
  margin: 0.3rem 0 0 2px;
  line-height: 1.4;
}

/* ── Eye toggle ──────────────────────────────────────────── */

.af-eye {
  background: none;
  border: none;
  padding: 4px;
  cursor: pointer;
  color: #9CA3AF;
  display: flex;
  align-items: center;
  border-radius: 4px;
  transition: color 0.15s;
  line-height: 0;
}
.af-eye:hover { color: #4F46E5; }
.af-eye:focus-visible {
  outline: 2px solid #4F46E5;
  outline-offset: 2px;
}

/* ── Role segmented control ──────────────────────────────── */

.af-role-field { margin-bottom: 1.125rem; }

.af-role-field__label {
  display: block;
  font-size: 0.78rem;
  font-weight: 600;
  color: #6B7280;
  letter-spacing: 0.01em;
  margin-bottom: 0.45rem;
}

.af-role-group {
  display: flex;
  gap: 0.5rem;
}

.af-role-pill {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.4rem;
  min-height: 48px;
  border: 1.5px solid #E4E4EA;
  border-radius: 11px;
  background: #F7F7FA;
  color: #6B7280;
  font-size: 0.875rem;
  font-weight: 600;
  font-family: 'DM Sans', sans-serif;
  cursor: pointer;
  transition: border-color 0.18s, background 0.18s, color 0.18s, box-shadow 0.18s;
}
.af-role-pill:hover:not(:disabled):not(.af-role-pill--active) {
  border-color: #C7D2FE;
  color: #4F46E5;
  background: #F5F3FF;
}
.af-role-pill--active {
  border-color: #4F46E5;
  background: #EEF2FF;
  color: #4338CA;
  box-shadow: 0 0 0 3px rgba(79,70,229,0.12);
}
.af-role-pill--invalid { border-color: #EF4444; }
.af-role-pill:disabled { opacity: 0.6; cursor: not-allowed; }
.af-role-pill:focus-visible {
  outline: 2px solid #4F46E5;
  outline-offset: 2px;
}

/* ── Submit button ───────────────────────────────────────── */

.af-submit {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  width: 100%;
  min-height: 52px;
  margin-top: 1.5rem;
  background: #4338CA;
  color: #fff;
  border: none;
  border-radius: 50px;
  font-size: 0.9375rem;
  font-weight: 700;
  font-family: 'DM Sans', sans-serif;
  cursor: pointer;
  box-shadow: 0 4px 16px rgba(67, 56, 202, 0.35);
  transition:
    background  0.2s,
    box-shadow  0.2s,
    transform   0.15s;
}
.af-submit:hover:not(:disabled) {
  background: #3730A3;
  box-shadow: 0 6px 24px rgba(67, 56, 202, 0.45);
  transform: translateY(-1px);
}
.af-submit:active:not(:disabled) {
  transform: translateY(0);
}
.af-submit:disabled {
  opacity: 0.62;
  cursor: not-allowed;
  transform: none;
}
.af-submit:focus-visible {
  outline: 2px solid #4F46E5;
  outline-offset: 3px;
}

/* ── Spinner ─────────────────────────────────────────────── */

@keyframes af-spin { to { transform: rotate(360deg); } }
.af-spinner {
  width: 16px;
  height: 16px;
  border: 2.5px solid rgba(255, 255, 255, 0.35);
  border-top-color: #fff;
  border-radius: 50%;
  animation: af-spin 0.65s linear infinite;
  flex-shrink: 0;
}

/* ── OR divider ──────────────────────────────────────────── */

.af-divider {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  margin: 1.5rem 0 1.25rem;
  color: #9CA3AF;
  font-size: 0.75rem;
  font-weight: 600;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}
.af-divider::before,
.af-divider::after {
  content: '';
  flex: 1;
  height: 1px;
  background: #EBEBF0;
}

/* ── Google button ───────────────────────────────────────── */

.af-google {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.6rem;
  width: 100%;
  min-height: 48px;
  background: #fff;
  border: 1.5px solid #E4E4EA;
  border-radius: 50px;
  font-size: 0.9rem;
  font-weight: 600;
  font-family: 'DM Sans', sans-serif;
  color: #374151;
  cursor: pointer;
  box-shadow: 0 1px 4px rgba(0,0,0,0.05);
  transition:
    border-color 0.2s,
    box-shadow   0.2s,
    transform    0.15s;
}
.af-google:hover:not(:disabled) {
  border-color: #4F46E5;
  box-shadow: 0 3px 12px rgba(79,70,229,0.14);
  transform: translateY(-1px);
}
.af-google:disabled { opacity: 0.6; cursor: not-allowed; }
.af-google:focus-visible {
  outline: 2px solid #4F46E5;
  outline-offset: 3px;
}

/* ── Responsive ──────────────────────────────────────────── */

@media (max-width: 767px) {
  .af-card { border-radius: 16px; padding: 1.5rem; }
  .af-root { background: #fff; }
  .af-form-side { padding: 1.25rem 1rem; align-items: flex-start; padding-top: 2rem; }
}

/* ── Reduced motion ──────────────────────────────────────── */

@media (prefers-reduced-motion: reduce) {
  .af-root,
  .af-card,
  .af-form-wrap,
  .af-card--exit,
  .af-label,
  .af-input,
  .af-submit,
  .af-google,
  .af-tab,
  .af-role-pill {
    animation: none !important;
    transition: none !important;
  }
}
`;
