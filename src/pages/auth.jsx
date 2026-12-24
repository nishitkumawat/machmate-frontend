import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import { ArrowLeft, ArrowRight, Check, ClipboardList, Factory } from "lucide-react";
import { api, asset, problem } from "../lib/api.js";
import { Brand, Button, Field } from "../components/ui.jsx";

function AuthPage({ mode, user, refresh }) {
  const navigate = useNavigate();
  if (user)
    return (
      <div className="loading">
        You are already signed in.{" "}
        <Link to={user.role === "maker" ? "/maker-dashboard" : "/dashboard"}>
          Open workspace
        </Link>
      </div>
    );
  return (
    <div className="auth-shell">
      <aside className="auth-aside">
        <Brand />
        <div className="auth-aside-copy">
          <div className="eyebrow">A BETTER WAY TO WORK TOGETHER</div>
          <h1>
            Built for the
            <br />
            people who
            <br />
            <em>make things.</em>
          </h1>
          <p>
            Bring your manufacturing work and your next great partner a little
            closer.
          </p>
          <div className="auth-aside-image">
            <img
              src={asset("cnc-workshop-magnifier-logo.png")}
              alt="CNC workshop magnifier logo"
            />
            <span>
              Precision capability.
              <br />
              <b>Real partnership.</b>
            </span>
          </div>
        </div>
        <small>© MachMate</small>
      </aside>
      <section className="auth-content">
        <Link className="back-home" to="/">
          <ArrowLeft size={16} /> Back to MachMate
        </Link>
        {mode === "login" ? (
          <LoginForm refresh={refresh} />
        ) : mode === "signup" ? (
          <SignupForm refresh={refresh} />
        ) : (
          <ForgotForm onDone={() => navigate("/login")} />
        )}
      </section>
    </div>
  );
}

function LoginForm({ refresh }) {
  const navigate = useNavigate();
  const [email, setEmail] = useState(""),
    [password, setPassword] = useState(""),
    [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const { data } = await api.post("/auth/login/", {
        email,
        password,
        remember_me: true,
      });
      await refresh();
      navigate(data.role === "maker" ? "/maker-dashboard" : "/dashboard", {
        replace: true,
      });
    } catch (err) {
      setError(problem(err));
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="auth-form-wrap">
      <div className="eyebrow">WELCOME BACK</div>
      <h2>
        Log in to your
        <br />
        workspace.
      </h2>
      <p className="auth-intro">Pick up where your team left off.</p>
      <form onSubmit={submit}>
        <Field
          label="Email address"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@company.com"
          required
        />
        <Field
          label="Password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Enter your password"
          required
        />
        <div className="form-between">
          <span>Stay signed in until you log out</span>
          <Link to="/forgot-password">Forgot password?</Link>
        </div>
        {error && <div className="notice notice-error">{error}</div>}
        <Button disabled={busy}>
          {busy ? "Logging in…" : "Log in"}
          <ArrowRight size={16} />
        </Button>
      </form>
      <div className="auth-switch">
        New to MachMate? <Link to="/signup">Create an account</Link>
      </div>
    </div>
  );
}

function SignupForm({ refresh }) {
  const navigate = useNavigate();
  const [v, setV] = useState({
      name: "",
      email: "",
      phone: "",
      password: "",
      accountType: "buyer",
      referralCode: "",
    }),
    [otp, setOtp] = useState(""),
    [sent, setSent] = useState(false),
    [verified, setVerified] = useState(false),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [done, setDone] = useState(false);
  const change = (e) => setV({ ...v, [e.target.name]: e.target.value });
  const send = async () => {
    setBusy(true);
    setError("");
    try {
      await api.post("/auth/send-phone-otp/", { phone: v.phone });
      setSent(true);
    } catch (e) {
      setError(problem(e));
    } finally {
      setBusy(false);
    }
  };
  const verify = async () => {
    setBusy(true);
    try {
      await api.post("/auth/verify-phone-otp/", { phone: v.phone, otp });
      setVerified(true);
      setError("");
    } catch (e) {
      setError(problem(e));
    } finally {
      setBusy(false);
    }
  };
  const submit = async (e) => {
    e.preventDefault();
    setError("");
    if (!verified) {
      setError("Verify your phone number before creating your account.");
      return;
    }
    setBusy(true);
    try {
      await api.post("/auth/register/", { ...v, accountType: v.accountType });
      if (v.accountType === "maker") {
        await api.post("/auth/login/", { email: v.email, password: v.password, remember_me: true });
        await refresh();
        navigate("/maker-dashboard/company", { replace: true });
        return;
      }
      setDone(true);
    } catch (e) {
      setError(problem(e));
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="auth-form-wrap">
      <div className="eyebrow">GET STARTED</div>
      <h2>
        Create your
        <br />
        MachMate account.
      </h2>
      <p className="auth-intro">One account. A more connected way to make.</p>
      {done ? (
        <div className="success-card">
          <span>
            <Check />
          </span>
          <h3>You’re on your way.</h3>
          <p>{v.accountType === "maker" ? "Your account is ready. Log in to complete your company profile before opening the maker workspace." : "Your account is ready. Log in to open your workspace."}</p>
          <Link className="button button-primary" to="/login">
            Go to log in <ArrowRight size={16} />
          </Link>
        </div>
      ) : (
        <form onSubmit={submit}>
          <div className="role-choice">
            <button
              type="button"
              className={v.accountType === "buyer" ? "selected" : ""}
              onClick={() => setV({ ...v, accountType: "buyer" })}
            >
              <ClipboardList />
              Want to give work
            </button>
            <button
              type="button"
              className={v.accountType === "maker" ? "selected" : ""}
              onClick={() => setV({ ...v, accountType: "maker" })}
            >
              <Factory />
              Job Worker/Maker
            </button>
          </div>
          <Field
            label="Your name"
            name="name"
            value={v.name}
            onChange={change}
            required
          />
          <Field
            label="Work email"
            name="email"
            type="email"
            value={v.email}
            onChange={change}
            required
          />
          <Field
            label="Phone number"
            name="phone"
            value={v.phone}
            onChange={(e) => {
              setV({
                ...v,
                phone: e.target.value.replace(/\D/g, "").slice(0, 10),
              });
              setVerified(false);
              setSent(false);
            }}
            inputMode="numeric"
            maxLength={10}
            required
          />
          {!verified && (
            <div className="inline-otp">
              {sent && (
                <Field
                  label="WhatsApp code"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  inputMode="numeric"
                  maxLength={6}
                  placeholder="6 digit code"
                />
              )}
              <Button
                type="button"
                variant="outline"
                disabled={busy}
                onClick={sent ? verify : send}
              >
                {sent ? "Verify phone" : "Send Code"}
              </Button>
            </div>
          )}
          <Field
            label="Password"
            name="password"
            type="password"
            value={v.password}
            onChange={change}
            required
            minLength={8}
          />
          <Field
            label="Referral code (optional)"
            name="referralCode"
            value={v.referralCode}
            onChange={change}
          />
          {error && <div className="notice notice-error">{error}</div>}
          <Button disabled={busy}>
            {busy ? "Please wait…" : "Create account"}
            <ArrowRight size={16} />
          </Button>
          <small className="password-note">
            Use at least 8 characters, one uppercase letter and one symbol.
          </small>
        </form>
      )}
      <div className="auth-switch">
        Already have an account? <Link to="/login">Log in</Link>
      </div>
    </div>
  );
}

function ForgotForm({ onDone }) {
  const [phone, setPhone] = useState(""),
    [otp, setOtp] = useState(""),
    [step, setStep] = useState(1),
    [password, setPassword] = useState(""),
    [confirm, setConfirm] = useState(""),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [success, setSuccess] = useState("");
  const run = async (fn) => {
    setBusy(true);
    setError("");
    setSuccess("");
    try {
      await fn();
    } catch (e) {
      setError(problem(e));
    } finally {
      setBusy(false);
    }
  };
  const identity = { phone };
  return (
    <div className="auth-form-wrap">
      <div className="eyebrow">ACCOUNT RECOVERY · STEP {step} OF 3</div>
      <h2>
        {step === 1
          ? "Reset your password."
          : step === 2
            ? "Check WhatsApp."
            : "Choose a new password."}
      </h2>
      <p className="auth-intro">
        {step === 1
          ? "We’ll send a secure, one-time code to the phone number linked to your account."
          : step === 2
            ? "Enter the six digit code sent to +91 " + phone + "."
            : "Create a strong password you haven’t used before."}
      </p>
      {step === 1 ? (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            run(async () => {
              await api.post("/auth/forgot-send-phone-otp/", identity);
              setStep(2);
              setSuccess("Your reset code was sent to WhatsApp.");
            });
          }}
        >
          <Field
            label="Account phone number"
            type="tel"
            value={phone}
            onChange={(e) =>
              setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))
            }
            inputMode="numeric"
            maxLength={10}
            placeholder="10-digit mobile number"
            required
          />
          {error && <div className="notice notice-error">{error}</div>}
          <Button disabled={busy}>
            {busy ? "Sending code…" : "Send WhatsApp reset code"}
            <ArrowRight size={16} />
          </Button>
        </form>
      ) : step === 2 ? (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            run(async () => {
              await api.post("/auth/forgot-verify-phone-otp/", {
                ...identity,
                otp,
              });
              setStep(3);
            });
          }}
        >
          <Field
            label="6 digit WhatsApp code"
            value={otp}
            onChange={(e) =>
              setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))
            }
            inputMode="numeric"
            maxLength={6}
            required
          />
          {error && <div className="notice notice-error">{error}</div>}
          {success && <div className="notice notice-success">{success}</div>}
          <Button disabled={busy}>
            {busy ? "Checking…" : "Verify code"}
            <ArrowRight size={16} />
          </Button>
          <button
            type="button"
            className="subtle-link"
            disabled={busy}
            onClick={() =>
              run(async () => {
                await api.post("/auth/forgot-send-phone-otp/", identity);
                setSuccess("A fresh code was sent to WhatsApp.");
              })
            }
          >
            Resend code
          </button>
        </form>
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (password !== confirm) {
              setError("Passwords do not match.");
              return;
            }
            run(async () => {
              await api.post("/auth/reset-password/", {
                ...identity,
                otp,
                new_password: password,
              });
              setSuccess("Password changed. You can now log in.");
              setTimeout(onDone, 1100);
            });
          }}
        >
          <Field
            label="New password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            minLength={8}
          />
          <Field
            label="Confirm new password"
            type="password"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            required
          />
          {error && <div className="notice notice-error">{error}</div>}
          {success && <div className="notice notice-success">{success}</div>}
          <Button disabled={busy}>
            {busy ? "Saving…" : "Save new password"}
            <Check size={16} />
          </Button>
        </form>
      )}
      <div className="auth-switch">
        <Link to="/login">Back to log in</Link>
      </div>
    </div>
  );
}

export { AuthPage };
