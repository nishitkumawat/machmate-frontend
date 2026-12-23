import { useCallback, useEffect, useState } from "react";
import axios from "axios";
import {
  Link,
  Navigate,
  Route,
  Routes,
  useLocation,
  useNavigate,
  useParams,
} from "react-router-dom";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  Bell,
  CalendarDays,
  Check,
  ChevronDown,
  CircleHelp,
  CreditCard,
  ClipboardList,
  Factory,
  FileText,
  Download,
  Gauge,
  LogOut,
  Menu,
  Plus,
  ReceiptText,
  Search,
  Settings,
  ShieldCheck,
  Sparkles,
  Upload,
  UserRound,
  X,
} from "lucide-react";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_HOST || "",
  withCredentials: true,
});
const asset = (name) => `/assets/${name}`;
const problem = (err) =>
  err.response?.data?.error ||
  err.response?.data?.message ||
  "Something went wrong. Please try again.";
const money = (v) => `₹${Number(v || 0).toLocaleString("en-IN")}`;
const planCatalog = [
  {
    id: "basic",
    name: "Basic",
    features: [
      "10 quotations upload per month",
      "Standard listing in search results",
      "Basic customer support",
    ],
  },
  {
    id: "pro",
    name: "Pro",
    recommended: true,
    features: [
      "100 quotations upload per month",
      "Priority visibility in search",
      "Faster response times",
      "Dedicated customer support",
    ],
  },
  {
    id: "premium",
    name: "Premium",
    features: [
      "Unlimited quotations upload",
      "Highlighted quotations",
      "Top priority in search results",
      "24/7 premium support",
      "Early access to new features",
    ],
  },
];
const billingPeriods = [
  { id: "1_month", label: "1 Month", months: 1 },
  { id: "3_months", label: "3 Months", months: 3 },
  { id: "6_months", label: "6 Months", months: 6 },
  { id: "12_months", label: "12 Months", months: 12 },
];
const planPrices = {
  basic: {
    "1_month": 49900,
    "3_months": 142000,
    "6_months": 264000,
    "12_months": 479000,
  },
  pro: {
    "1_month": 149900,
    "3_months": 427000,
    "6_months": 790000,
    "12_months": 1439000,
  },
  premium: {
    "1_month": 349900,
    "3_months": 995000,
    "6_months": 1848000,
    "12_months": 3359000,
  },
};

function Brand({ dark = false }) {
  return (
    <Link className={`brand ${dark ? "brand-dark" : ""}`} to="/">
      <img src={asset("logo-dark.png")} />
      <span>
        machmate<span className="brand-dot">.</span>
      </span>
    </Link>
  );
}

function Button({ children, variant = "primary", ...props }) {
  return (
    <button className={`button button-${variant}`} {...props}>
      {children}
    </button>
  );
}
function Field({ label, error, ...props }) {
  return (
    <label className="field">
      <span>{label}</span>
      <input {...props} />
      {error && <small className="error">{error}</small>}
    </label>
  );
}

function App() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null),
    [loading, setLoading] = useState(true);
  const refresh = useCallback(async () => {
    try {
      const { data } = await api.get("/auth/me/");
      if (data.isAuthenticated) {
        const p = await api.get("/auth/profile/").catch(() => ({ data: {} }));
        setUser({ ...p.data, role: data.role });
      } else setUser(null);
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);
  useEffect(() => {
    refresh();
  }, [refresh]);
  const signOut = async () => {
    await api.post("/auth/logout/").catch(() => {});
    setUser(null);
    navigate("/", { replace: true });
  };
  if (loading)
    return (
      <div className="loading" aria-busy="true">
        <Settings className="loading-gear" size={60} />
        <span>Getting Your Site Ready...</span>
      </div>
    );
  return (
    <Routes>
      <Route
        path="/"
        element={
          user ? (
            <Navigate
              to={user.role === "maker" ? "/maker-dashboard" : "/dashboard"}
              replace
            />
          ) : (
            <Home user={user} />
          )
        }
      />
      <Route path="/home" element={<Home user={user} />} />
      <Route
        path="/login"
        element={<AuthPage mode="login" user={user} refresh={refresh} />}
      />
      <Route
        path="/signup"
        element={<AuthPage mode="signup" user={user} refresh={refresh} />}
      />
      <Route
        path="/forgot-password"
        element={<AuthPage mode="forgot" user={user} refresh={refresh} />}
      />
      <Route
        path="/dashboard"
        element={<Workspace user={user} refresh={refresh} signOut={signOut} />}
      />
      <Route
        path="/dashboard/projects"
        element={
          <Workspace
            user={user}
            refresh={refresh}
            signOut={signOut}
            initialTab="My projects"
          />
        }
      />
      <Route
        path="/dashboard/projects/new"
        element={
          <Workspace
            user={user}
            refresh={refresh}
            signOut={signOut}
            initialTab="New project"
          />
        }
      />
      <Route
        path="/dashboard/projects/:projectId/edit"
        element={
          <Workspace
            user={user}
            refresh={refresh}
            signOut={signOut}
            initialTab="Edit project"
          />
        }
      />
      <Route
        path="/dashboard/projects/:projectId"
        element={
          <Workspace
            user={user}
            refresh={refresh}
            signOut={signOut}
            initialTab="Project details"
          />
        }
      />
      <Route
        path="/dashboard/projects/:projectId/quotations"
        element={
          <Workspace
            user={user}
            refresh={refresh}
            signOut={signOut}
            initialTab="Project quotations"
          />
        }
      />
      <Route
        path="/dashboard/orders"
        element={
          <Workspace
            user={user}
            refresh={refresh}
            signOut={signOut}
            initialTab="Completed orders"
          />
        }
      />
      <Route path="/dashboard/billing" element={<Workspace user={user} refresh={refresh} signOut={signOut} initialTab="Billing" />} />
      <Route
        path="/dashboard/profile"
        element={
          <Workspace
            user={user}
            refresh={refresh}
            signOut={signOut}
            initialTab="Profile"
          />
        }
      />
      <Route
        path="/maker-dashboard"
        element={
          <Workspace
            user={user}
            refresh={refresh}
            signOut={signOut}
            initialTab="Find projects"
          />
        }
      />
      <Route
        path="/maker-dashboard/projects"
        element={
          <Workspace
            user={user}
            refresh={refresh}
            signOut={signOut}
            initialTab="Find projects"
          />
        }
      />
      <Route
        path="/maker-dashboard/projects/:projectId"
        element={
          <Workspace
            user={user}
            refresh={refresh}
            signOut={signOut}
            initialTab="Opportunity details"
          />
        }
      />
      <Route
        path="/maker-dashboard/quotations"
        element={
          <Workspace
            user={user}
            refresh={refresh}
            signOut={signOut}
            initialTab="My quotations"
          />
        }
      />
      <Route
        path="/maker-dashboard/quotations/:quotationId"
        element={
          <Workspace
            user={user}
            refresh={refresh}
            signOut={signOut}
            initialTab="Quotation details"
          />
        }
      />
      <Route
        path="/maker-dashboard/company"
        element={
          <Workspace
            user={user}
            refresh={refresh}
            signOut={signOut}
            initialTab="Company profile"
          />
        }
      />
      <Route path="/maker-dashboard/billing" element={<Workspace user={user} refresh={refresh} signOut={signOut} initialTab="Billing" />} />
      <Route
        path="/maker-dashboard/profile"
        element={
          <Workspace
            user={user}
            refresh={refresh}
            signOut={signOut}
            initialTab="Profile"
          />
        }
      />
      <Route
        path="/project/:projectId"
        element={
          user?.role === "maker" ? (
            <Workspace
              user={user}
              refresh={refresh}
              signOut={signOut}
              initialTab="Opportunity details"
            />
          ) : (
            <Navigate to={user ? "/dashboard" : "/login"} replace />
          )
        }
      />
      <Route
        path="/buyerprofile"
        element={
          <Navigate
            to={
              user?.role === "buyer"
                ? "/dashboard/profile"
                : user
                  ? "/maker-dashboard/profile"
                  : "/login"
            }
            replace
          />
        }
      />
      <Route
        path="/makerprofile"
        element={
          <Navigate
            to={
              user?.role === "maker"
                ? "/maker-dashboard/company"
                : user
                  ? "/dashboard/profile"
                  : "/login"
            }
            replace
          />
        }
      />
      <Route
        path="/subscription"
        element={
          user?.role === "maker" ? (
            <Workspace
              user={user}
              refresh={refresh}
              signOut={signOut}
              initialTab="Plans"
            />
          ) : (
            <Navigate to={user ? "/dashboard" : "/login"} replace />
          )
        }
      />
      <Route
        path="/terms"
        element={<InfoPage title="Terms and conditions" />}
      />
      <Route path="/privacy" element={<InfoPage title="Privacy policy" />} />
      <Route path="/shipping" element={<InfoPage title="Shipping policy" />} />
      <Route
        path="/cancellation"
        element={<InfoPage title="Cancellation and refunds" />}
      />
      <Route path="/contact" element={<InfoPage title="Contact MachMate" />} />
      <Route path="*" element={<NotFound user={user} />} />
    </Routes>
  );
}

function NotFound() {
  const location = useLocation();
  return (
    <main className="error-page">
      <div className="error-page-card">
        <span className="error-code">
          404 <i>·</i> PAGE NOT FOUND
        </span>
        <div className="error-art" aria-hidden="true">
          <span>4</span>
          <Settings size={74} />
          <span>4</span>
        </div>
        <h1>We couldn’t find that page.</h1>
        <p>The link may be outdated, or the address may have a typo.</p>
        <small className="error-path">
          Requested page: {location.pathname}
        </small>
        <Link className="button button-primary" to="/home">
          <ArrowLeft size={17} /> Go to home
        </Link>
      </div>
    </main>
  );
}

function PublicHeader({ user }) {
  return (
    <header className="public-header wrap">
      <Brand dark />
      <nav>
        <a href="#how">How it works</a>
        <a href="#capabilities">Capabilities</a>
        <a href="#about">About</a>
      </nav>
      <div className="header-actions">
        {user ? (
          <Link
            className="button button-primary"
            to={user.role === "maker" ? "/maker-dashboard" : "/dashboard"}
          >
            Open workspace <ArrowRight size={16} />
          </Link>
        ) : (
          <>
            <Link className="login-link" to="/login">
              Log in
            </Link>
            <Link className="button button-primary" to="/signup">
              Get started <ArrowRight size={16} />
            </Link>
          </>
        )}
      </div>
    </header>
  );
}

function Home({ user }) {
  return (
    <>
      <PublicHeader user={user} />
      <main>
        <section className="hero-machining">
          <img
            className="machining-backdrop"
            src={asset("modern-cnc-shop.png")}
            alt="Modern industrial CNC machine shop"
          />
          <div className="machine-shade" />
          <div className="technical-overlay" aria-hidden="true" />
          <div className="hero-machining-inner wrap">
            <div className="eyebrow">
              <span className="eyebrow-dot" />
              THE MANUFACTURING NETWORK
            </div>
            <h1>
              Precision.
              <br />
              <em>Made possible.</em>
            </h1>
            <p className="hero-lede">
              Bring your manufacturing brief to life with the right partners,
              clear quotations and one connected workspace.
            </p>
            <div className="hero-actions">
              <Link
                className="button button-primary button-large"
                to={
                  user
                    ? user.role === "maker"
                      ? "/maker-dashboard"
                      : "/dashboard/projects/new"
                    : "/signup"
                }
              >
                Post a project <ArrowRight size={17} />
              </Link>
              <a className="text-action" href="#how">
                Discover MachMate <ArrowDown size={16} />
              </a>
            </div>
            <div className="trust-row">
              <div className="avatar-stack">
                <b>R</b>
                <b>M</b>
                <b>A</b>
                <b>+</b>
              </div>
              <span>
                Built for buyers and makers
                <br />
                <strong>working better together</strong>
              </span>
            </div>
          </div>
          <div className="hero-spec">
            <span>SHOP FLOOR / 01</span>
            <b>
              DESIGNED TO MAKE
              <br />
              BETTER CONNECTIONS
            </b>
            <i>⌀ 24.00&nbsp;&nbsp; ±0.02</i>
          </div>
        </section>
        <section className="logo-strip">
          <div className="wrap strip-inner">
            <span>MADE FOR THE PEOPLE BEHIND</span>
            <b>PRECISION PARTS</b>
            <i />
            <b>BETTER SUPPLY CHAINS</b>
            <i />
            <b>REAL ENGINEERING</b>
          </div>
        </section>
        <section className="section wrap" id="capabilities">
          <div className="section-heading">
            <div>
              <div className="eyebrow">ONE PLACE TO MOVE WORK FORWARD</div>
              <h2>
                Less chasing.
                <br />
                <em>More making.</em>
              </h2>
            </div>
            <p>
              MachMate brings project briefs, supplier responses and decisions
              into one clear view.
            </p>
          </div>
          <div className="feature-grid">
            <article className="feature-card feature-dark">
              <div className="feature-top">
                <span>01 / FOR BUYERS</span>
                <ClipboardList />
              </div>
              <h3>
                Turn a requirement
                <br />
                into real options.
              </h3>
              <p>
                Share a project once. Review clear quotations from makers and
                choose the right fit for your timeline and budget.
              </p>
              <Link
                to={
                  user
                    ? user.role === "maker"
                      ? "/maker-dashboard"
                      : "/dashboard/projects/new"
                    : "/signup"
                }
              >
                Start a project <ArrowRight size={15} />
              </Link>
              <div className="mini-project">
                <span className="mini-label">ACTIVE PROJECT</span>
                <b>Aluminium housing · CNC</b>
                <div className="mini-progress">
                  <span />
                </div>
                <small>3 partner responses</small>
              </div>
            </article>
            <article className="feature-card feature-cream">
              <div className="feature-top">
                <span>02 / FOR MAKERS</span>
                <Factory />
              </div>
              <h3>
                Find work that fits
                <br />
                your capability.
              </h3>
              <p>
                Discover live opportunities, understand what buyers need and
                send thoughtful quotations from one workspace.
              </p>
              <Link to={user?.role === "maker" ? "/maker-dashboard" : user ? "/dashboard" : "/signup"}>
                {user?.role === "buyer" ? "Open your workspace" : "Explore maker tools"} <ArrowRight size={15} />
              </Link>
              <div className="maker-chip">
                <span className="chip-icon">
                  <Gauge size={17} />
                </span>
                <span>
                  <b>Built around your shop</b>
                  <small>Capability-first opportunities</small>
                </span>
                <ArrowRight size={16} />
              </div>
            </article>
            <article className="feature-card feature-blue">
              <div className="feature-top">
                <span>03 / BUILT TO BE CLEAR</span>
                <ShieldCheck />
              </div>
              <h3>
                Know what happens
                <br />
                at every step.
              </h3>
              <p>
                Keep project details, responses, updates and next steps together
                without losing the thread.
              </p>
              <Link to="#how">
                See the process <ArrowRight size={15} />
              </Link>
              <div className="steps-mini">
                <span>
                  <Check size={13} />
                </span>
                <span>
                  <Check size={13} />
                </span>
                <span>03</span>
                <small>
                  Brief&nbsp;&nbsp; → &nbsp;&nbsp;Quotes&nbsp;&nbsp; →
                  &nbsp;&nbsp;Decision
                </small>
              </div>
            </article>
          </div>
        </section>
        <section className="process-band" id="how">
          <div className="wrap process-inner">
            <div>
              <div className="eyebrow">A GOOD PROCESS, MADE SIMPLE</div>
              <h2>
                From brief to
                <br />
                <em>better outcomes.</em>
              </h2>
              <p>
                Everything you need to move a manufacturing project forward,
                thoughtfully organized.
              </p>
              <Link
                to={user ? "/dashboard" : "/signup"}
                className="button button-light"
              >
                Get started <ArrowRight size={16} />
              </Link>
            </div>
            <div className="process-list">
              <div>
                <span>01</span>
                <div>
                  <b>Share the brief</b>
                  <small>Describe the work, timeline and budget.</small>
                </div>
                <ArrowRight />
              </div>
              <div>
                <span>02</span>
                <div>
                  <b>Compare responses</b>
                  <small>Get quotations from capable makers.</small>
                </div>
                <ArrowRight />
              </div>
              <div>
                <span>03</span>
                <div>
                  <b>Choose your partner</b>
                  <small>Make the next step with confidence.</small>
                </div>
                <ArrowRight />
              </div>
            </div>
          </div>
        </section>
        <section className="cta-section wrap" id="about">
          <div className="cta-panel">
            <div>
              <div className="eyebrow">MAKE THE NEXT CONNECTION</div>
              <h2>
                Good work deserves
                <br />a good <em>match.</em>
              </h2>
              <p>Join a network built to help manufacturing move forward.</p>
            </div>
            <Link
              to={user ? "/dashboard" : "/signup"}
              className="button button-primary button-large"
            >
              Join MachMate <ArrowRight size={17} />
            </Link>
            <div className="cta-watermark">M</div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}

function Footer() {
  return (
    <footer className="footer">
      <div className="wrap footer-main">
        <div>
          <Brand dark />
          <p>
            Helping great manufacturing work
            <br />
            find the right people to make it.
          </p>
        </div>
        <div>
          <b>EXPLORE</b>
          <Link to="/signup">Get started</Link>
          <Link to="/login">Log in</Link>
          <a href="/#how">How it works</a>
        </div>
        <div>
          <b>INFORMATION</b>
          <Link to="/contact">Contact</Link>
          <Link to="/terms">Terms</Link>
          <Link to="/privacy">Privacy</Link>
        </div>
        <div>
          <b>POLICIES</b>
          <Link to="/shipping">Shipping policy</Link>
          <Link to="/cancellation">Cancellation & refunds</Link>
        </div>
      </div>
      <div className="wrap footer-bottom">
        <span>
          © {new Date().getFullYear()} MachMate. Built for better making.
        </span>
        <span>
          Made for manufacturing in India <span className="flag">✦</span>
        </span>
        <span className="footer-credit">
          Crafted &amp; Engineered By{" "}
          <a
            href="https://nishitkumawat.netlify.app/"
            target="_blank"
            rel="noopener noreferrer"
          >
            Nishit Kumawat
          </a>
        </span>
      </div>
    </footer>
  );
}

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
          <SignupForm />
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

function SignupForm() {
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
          <p>Your account is ready. Log in to open your workspace.</p>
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
function Workspace({ user, refresh, signOut, initialTab }) {
  const navigate = useNavigate(),
    location = useLocation(),
    { projectId, quotationId } = useParams();
  const [tab, setTabState] = useState(initialTab || "Overview"),
    [projects, setProjects] = useState([]),
    [quotes, setQuotes] = useState([]),
    [busy, setBusy] = useState(true),
    [toast, setToast] = useState(""),
    [menuOpen, setMenuOpen] = useState(false);
  const role = user?.role;
  const profilePath = role === "maker" ? "/maker-dashboard/profile" : "/dashboard/profile";
  const isMakerPath =
    location.pathname.startsWith("/maker-dashboard") ||
    location.pathname.startsWith("/project/");
  useEffect(() => {
    if (!user) {
      navigate("/login", { replace: true });
      return;
    }
    if (
      role === "maker" &&
      !isMakerPath &&
      location.pathname !== "/subscription"
    ) {
      navigate("/maker-dashboard", { replace: true });
      return;
    }
    if (role === "buyer" && isMakerPath) {
      navigate("/dashboard", { replace: true });
      return;
    }
    setTabState(initialTab || (role === "maker" ? "Find projects" : "Overview"));
  }, [user, role, isMakerPath, location.pathname, initialTab, navigate]);
  const tabPaths =
    role === "buyer"
      ? {
          Overview: "/dashboard",
          "My projects": "/dashboard/projects",
          "New project": "/dashboard/projects/new",
          "Edit project": "/dashboard/projects/" + (projectId || "") + "/edit",
          "Project details": "/dashboard/projects/" + (projectId || ""),
          "Project quotations":
            "/dashboard/projects/" + (projectId || "") + "/quotations",
          "Completed orders": "/dashboard/orders",
          Billing: "/dashboard/billing",
          Profile: "/dashboard/profile",
          "Company profile": "/dashboard/profile",
          Plans: "/subscription",
        }
      : {
          Overview: "/maker-dashboard",
          "Find projects": "/maker-dashboard/projects",
          "Opportunity details":
            "/maker-dashboard/projects/" + (projectId || ""),
          "My quotations": "/maker-dashboard/quotations",
          "Quotation details":
            "/maker-dashboard/quotations/" + (quotationId || ""),
          Profile: "/maker-dashboard/profile",
          "Company profile": "/maker-dashboard/company",
          Plans: "/subscription",
          Billing: "/maker-dashboard/billing",
        };
  const setTab = (next) => {
    setTabState(next);
    const path = tabPaths[next];
    if (path) navigate(path);
  };
  const load = useCallback(async () => {
    if (!role) return;
    setBusy(true);
    const endpoints = role === "buyer"
      ? ["/buyer/projects/", "/buyer/orders/completed/"]
      : ["/maker/projects/open/", "/maker/quotations/"];
    const results = await Promise.allSettled(endpoints.map((url) => api.get(url)));
    const failures = [];
    results.forEach((result, index) => {
      if (result.status === "fulfilled" && Array.isArray(result.value.data)) {
        if (index === 0) setProjects(result.value.data);
        else setQuotes(result.value.data);
      } else {
        if (index === 0) setProjects([]);
        else setQuotes([]);
        failures.push(result.status === "rejected" ? problem(result.reason) : "Unexpected response from the server.");
      }
    });
    if (failures.length) {
      setToast(failures.length === results.length
        ? failures[0]
        : "Some workspace information could not be loaded. You can still use the sections that are available.");
    }
    else {
      setToast("");
    }
    setBusy(false);
  }, [role]);
  useEffect(() => {
    load();
  }, [load]);
  if (!user) return null;
  if (
    (role === "maker" &&
      !isMakerPath &&
      location.pathname !== "/subscription") ||
    (role === "buyer" && isMakerPath)
  )
    return (
      <div className="loading">
        <div className="spinner" />
        <span>Opening your workspace</span>
      </div>
    );
  const tabs =
    role === "buyer"
      ? ["Overview", "My projects", "Completed orders", "Billing", "Profile"]
      : [
          "Find projects",
          "My quotations",
          "Company profile",
          "Plans",
          "Billing",
          "Profile",
        ];
  const icons = {
    Overview: <Gauge />,
    "My projects": <ClipboardList />,
    "New project": <Plus />,
    "Completed orders": <FileText />,
    "Find projects": <ClipboardList />,
    "My quotations": <FileText />,
    "Company profile": <Factory />,
    Plans: <Sparkles />,
    Billing: <ReceiptText />,
    Profile: <UserRound />,
  };
  return (
    <div className="workspace">
      <aside className={"sidebar " + (menuOpen ? "sidebar-open" : "")}>
        <Brand dark />
        <div className="workspace-label">
          {role === "buyer" ? "BUYER WORKSPACE" : "MAKER WORKSPACE"}
        </div>
        <nav>
          {tabs.map((x) => (
            <Link
              key={x}
              className={tab === x ? "active" : ""}
              to={tabPaths[x]}
              onClick={() => setMenuOpen(false)}
            >
              {icons[x]}
              {x}
            </Link>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <button onClick={() => navigate("/contact")}>
            <CircleHelp />
            Help centre
          </button>
          <div className="profile-mini">
            <span>{(user.name || "M").slice(0, 1).toUpperCase()}</span>
            <Link to={profilePath} onClick={() => setMenuOpen(false)} aria-label="Open your profile">
              <b>{user.name || "MachMate user"}</b>
              <small>{role} account</small>
            </Link>
            <button title="Log out" onClick={signOut}>
              <LogOut />
            </button>
          </div>
        </div>
      </aside>
      <main className="work-main">
        <header className="work-top">
          <div className="work-top-left">
            <button
              className="mobile-menu-button"
              aria-label="Open workspace menu"
              onClick={() => setMenuOpen(!menuOpen)}
            >
              <Menu />
            </button>
            <div className="crumb">
              <Link to={role === "maker" ? "/maker-dashboard" : "/dashboard"}>
                MachMate
              </Link>
              <span>/</span>
              {tab}
            </div>
          </div>
          <div>
            <button className="icon-button" title="Refresh data" onClick={load}>
              <ArrowDown />
            </button>
            <Link
              className="icon-button"
              title="Profile"
              aria-label="Open profile"
              to={profilePath}
            >
              <UserRound />
            </Link>
          </div>
        </header>
        <div className="work-content">
          <div className="work-heading">
            <div>
              <div className="eyebrow">
                {role === "buyer" ? "BUYER WORKSPACE" : "MAKER WORKSPACE"}
              </div>
              <h1>
                {tab === "Overview" ? (
                  <>
                    Good to see you,{" "}
                    <em>{(user.name || "there").split(" ")[0]}.</em>
                  </>
                ) : (
                  tab
                )}
              </h1>
              <p>
                {tab === "Overview"
                  ? role === "buyer"
                    ? "Keep your manufacturing projects moving."
                    : "Find work that fits your capabilities."
                  : "Project information, responses and next steps."}
              </p>
            </div>
            {role === "buyer" && tab !== "Plans" && (
              <Button onClick={() => setTab("New project")}>
                <Plus size={17} /> Post a project
              </Button>
            )}
          </div>
          {toast && (
            <div className="notice notice-success">
              {toast}
              <button onClick={() => setToast("")}>
                <X size={15} />
              </button>
            </div>
          )}
          <WorkspaceContent
            {...{
              tab,
              role,
              user,
              projects,
              quotes,
              busy,
              load,
              setTab,
              setToast,
              refresh,
              projectId,
              quotationId,
            }}
          />
        </div>
      </main>
      {menuOpen && (
        <button
          className="sidebar-scrim"
          aria-label="Close menu"
          onClick={() => setMenuOpen(false)}
        />
      )}
    </div>
  );
}

function WorkspaceContent({
  tab,
  role,
  user,
  projects,
  quotes,
  busy,
  load,
  setTab,
  setToast,
  refresh,
  projectId,
  quotationId,
}) {
  if (tab === "Overview" && role === "buyer")
    return (
      <>
        <div className="work-section-head">
          <div>
            <h2>
              {role === "buyer" ? "Your active projects" : "New opportunities"}
            </h2>
            <p>
              {role === "buyer"
                ? "Track progress and compare partner responses."
                : "Projects posted by buyers on MachMate."}
            </p>
          </div>
          <button onClick={() => setTab("My projects")}>
            View all <ArrowRight size={15} />
          </button>
        </div>
        <ProjectList projects={projects} busy={busy} />
      </>
    );
  if (tab === "My projects")
    return (
      <>
        <div className="work-section-head">
          <div>
            <h2>Active projects</h2>
            <p>Open a project to review its full brief and maker quotations.</p>
          </div>
          <Button onClick={() => setTab("New project")}>
            <Plus size={15} /> New project
          </Button>
        </div>
        <ProjectList projects={projects} busy={busy} />
      </>
    );
  if (tab === "New project")
    return (
      <NewProject
        onDone={() => {
          load();
          setToast("Project posted successfully.");
          setTab("My projects");
        }}
      />
    );
  if (tab === "Edit project") {
    const project = projects.find((p) => String(p.id) === String(projectId));
    if (busy) return <div className="empty-state">Loading project…</div>;
    if (!project)
      return (
        <Empty
          title="Project not found"
          text="This project may have been removed."
          action={<Link to="/dashboard/projects">Back to projects</Link>}
        />
      );
    return (
      <NewProject
        project={project}
        onCancel={() => setTab("Project details")}
        onDone={() => {
          load();
          setToast("Project details updated.");
          setTab("Project details");
        }}
      />
    );
  }
  if (tab === "Project details" || tab === "Project quotations")
    return (
      <BuyerProjectDetail
        project={projects.find((p) => String(p.id) === String(projectId))}
        projectId={projectId}
        quotationsOnly={tab === "Project quotations"}
        loading={busy}
        setToast={setToast}
        load={load}
      />
    );
  if (tab === "Find projects")
    return <MakerProjectList projects={projects} busy={busy} />;
  if (tab === "Opportunity details")
    return (
      <MakerOpportunityDetail
        loading={busy}
        project={projects.find((p) => String(p.id) === String(projectId))}
        projectId={projectId}
        setToast={setToast}
        load={load}
      />
    );
  if (tab === "Completed orders")
    return busy ? (
      <div className="empty-state">Loading completed orders…</div>
    ) : (
      <DataCards
        rows={quotes}
        titleKey="projectName"
        subKey="makerName"
        valueKey="amount"
        dateKey="completionDate"
        fileKey="report"
        empty="Completed orders will appear here."
      />
    );
  if (tab === "My quotations")
    return busy ? (
      <div className="empty-state">Loading quotations…</div>
    ) : (
      <MakerQuotationList rows={quotes} />
    );
  if (tab === "Quotation details")
    return (
      <MakerQuotationDetail
        loading={busy}
        quotation={quotes.find(
          (q) => String(q.quotation_id) === String(quotationId),
        )}
        quotationId={quotationId}
        setToast={setToast}
        load={load}
      />
    );
  if (tab === "Profile")
    return <Profile user={user} refresh={refresh} setToast={setToast} />;
  if (tab === "Company profile") return <CompanyProfile setToast={setToast} />;
  if (tab === "Plans") return <Plans setToast={setToast} />;
  if (tab === "Billing") return <Billing user={user} />;
  return null;
}

function ProjectList({ projects, busy }) {
  if (busy && !projects.length)
    return <div className="empty-state">Loading your projects…</div>;
  if (!projects.length)
    return (
      <Empty
        title="Nothing in progress yet"
        text="Post your first project and start hearing from manufacturing partners."
        action={
          <Link to="/dashboard/projects/new">
            Post a project <ArrowRight size={15} />
          </Link>
        }
      />
    );
  return (
    <div className="project-list">
      {projects.map((p) => (
        <article className="project-row" key={p.id}>
          <div className="project-symbol">
            <Factory />
          </div>
          <div className="project-main">
            <h3>{p.name}</h3>
            <p>
              {p.city}
              {p.state ? ", " + p.state : ""} · Target{" "}
              {p.estimatedDate || "date not set"}
            </p>
          </div>
          <div className="project-price">
            {money(p.maxPrice)}
            <small>Budget</small>
          </div>
          <span className="status-pill">Active</span>
          <Link className="row-action" to={"/dashboard/projects/" + p.id}>
            Project details <ArrowRight size={15} />
          </Link>
        </article>
      ))}
    </div>
  );
}

function BuyerProjectDetail({
  project,
  projectId,
  quotationsOnly,
  loading,
  setToast,
  load,
}) {
  const navigate = useNavigate();
  const [quotes, setQuotes] = useState([]),
    [busy, setBusy] = useState(true);
  useEffect(() => {
    let active = true;
    api
      .get("/buyer/projects/" + projectId + "/quotations/")
      .then((r) => {
        if (active) setQuotes(r.data);
      })
      .catch((e) => {
        if (active) setToast(problem(e));
      })
      .finally(() => {
        if (active) setBusy(false);
      });
    return () => {
      active = false;
    };
  }, [projectId, setToast]);
  if (!project && loading)
    return <div className="empty-state">Loading project details…</div>;
  if (!project)
    return (
      <Empty
        title="Project not found"
        text="This project may have been completed or removed."
        action={<Link to="/dashboard/projects">Back to projects</Link>}
      />
    );
  return (
    <div className="detail-layout">
      <article className="detail-card">
        <div className="detail-card-top">
          <span className="status-pill">{project.status || "Active"}</span>
          <span className="detail-ref">Project #{project.id}</span>
        </div>
        <h2>{project.name}</h2>
        <p className="detail-description">{project.description}</p>
        <div className="detail-facts">
          <div>
            <small>Budget</small>
            <b>{money(project.maxPrice)}</b>
          </div>
          <div>
            <small>Target date</small>
            <b>{project.estimatedDate || "Not specified"}</b>
          </div>
          <div>
            <small>Location</small>
            <b>
              {[project.city, project.state].filter(Boolean).join(", ") ||
                "Not specified"}
            </b>
          </div>
        </div>
        {project.address && (
          <div className="detail-block">
            <small>Project address</small>
            <p>{project.address}</p>
          </div>
        )}
        {project.pdfUrl && (
          <a
            className="drawing-link"
            href={project.pdfUrl}
            target="_blank"
            rel="noreferrer"
          >
            <FileText size={16} /> Open technical drawing
          </a>
        )}
        <div className="detail-actions">
          <Link className="button button-outline" to="/dashboard/projects">
            Back to projects
          </Link>
          <Link
            className="button button-outline"
            to={"/dashboard/projects/" + project.id + "/edit"}
          >
            Edit project
          </Link>
          <button
            className="button button-outline danger-button"
            onClick={async () => {
              if (
                !window.confirm(
                  "Delete this project and its pending quotations? This cannot be undone.",
                )
              )
                return;
              try {
                await api.delete("/buyer/projects/" + project.id + "/");
                setToast("Project deleted.");
                load();
                navigate("/dashboard/projects", { replace: true });
              } catch (e) {
                setToast(problem(e));
              }
            }}
          >
            Delete project
          </button>
          <Link
            className="button button-primary"
            to={"/dashboard/projects/" + project.id + "/quotations"}
          >
            View quotations <ArrowRight size={15} />
          </Link>
        </div>
      </article>
      <section className="detail-quotes">
        <div className="work-section-head">
          <div>
            <div className="eyebrow">MAKER RESPONSES</div>
            <h2>{quotationsOnly ? "All quotations" : "Quotations received"}</h2>
            <p>Review each proposal and choose the best fit.</p>
          </div>
          <span className="quote-count">{quotes.length}</span>
        </div>
        {busy ? (
          <div className="empty-state">Loading quotations…</div>
        ) : quotes.length ? (
          quotes.map((q) => (
            <article className="quote-detail-card" key={q.quotation_id}>
              <div className="quote-detail-head">
                <div className="maker-avatar">
                  {(q.maker_name || "M").slice(0, 1).toUpperCase()}
                </div>
                <div>
                  <h3>{q.maker_name || "MachMate maker"}</h3>
                  <small>
                    {q.maker_email || "Verified manufacturing partner"}
                  </small>
                </div>
                <span className={"status-pill status-" + (q.status || "pending").toLowerCase().replaceAll("_", "-")}>{(q.status || "Pending").replaceAll("_", " ")}</span>
              </div>
              <p>{q.description}</p>
              <div className="quote-detail-meta">
                <div>
                  <small>Quotation price</small>
                  <b>{money(q.price)}</b>
                </div>
                <div>
                  <small>Estimated date</small>
                  <b>{q.estimated_date || "Not specified"}</b>
                </div>
              </div>
              {q.pdf_quotation && (
                <a
                  className="drawing-link"
                  href={q.pdf_quotation}
                  target="_blank"
                  rel="noreferrer"
                >
                  <FileText size={15} /> View quotation document
                </a>
              )}
              {["pending", "negotiation_requested", "counter_offer"].includes((q.status || "pending").toLowerCase()) && (
                <div className="quote-actions">
                  <Button onClick={async () => {
                    try {
                      await api.post("/buyer/quotations/" + q.quotation_id + "/accept/");
                      setQuotes((current) => current.map((item) => item.quotation_id === q.quotation_id ? { ...item, status: "accepted" } : { ...item, status: "rejected" }));
                      setToast("Quotation accepted. The project is now in your orders.");
                      await load();
                      navigate("/dashboard/orders");
                    } catch (e) { setToast(problem(e)); }
                  }}>Accept <Check size={15} /></Button>
                  {!["negotiation_requested"].includes((q.status || "pending").toLowerCase()) && <Button variant="outline" onClick={async () => {
                    try {
                      await api.post("/buyer/quotations/" + q.quotation_id + "/action/", { action: "negotiate" });
                      setQuotes((current) => current.map((item) => item.quotation_id === q.quotation_id ? { ...item, status: "negotiation_requested" } : item));
                      setToast("Negotiation requested. The maker can send you a revised quotation.");
                    } catch (e) { setToast(problem(e)); }
                  }}>Negotiate</Button>}
                  <Button variant="outline" onClick={async () => {
                    try {
                      await api.post("/buyer/quotations/" + q.quotation_id + "/action/", { action: "reject" });
                      setQuotes((current) => current.map((item) => item.quotation_id === q.quotation_id ? { ...item, status: "rejected" } : item));
                      setToast("Quotation rejected.");
                    } catch (e) { setToast(problem(e)); }
                  }}>Reject</Button>
                </div>
              )}
            </article>
          ))
        ) : (
          <Empty
            title="No quotations yet"
            text="Makers will send proposals here after reviewing your brief. You can return to this page at any time."
          />
        )}
      </section>
    </div>
  );
}

const projectTemplates = [
  { name: "CNC machining", image: "cnc.jpg" },
  { name: "VMC machining", image: "vmc.png" },
  { name: "Wire EDM", image: "wirecut.png" },
  { name: "Laser cutting", image: "lasercut.jpg" },
  { name: "Grinding / finishing", image: "surfacegridning.png" },
  { name: "Gear manufacturing", image: "hobbing.jpg" },
  { name: "Slotting", image: "slotting.jpg" },
];
function NewProject({ onDone, project, onCancel, busy: loading }) {
  const [v, setV] = useState(() =>
      project
        ? {
            name: project.name || "",
            description: project.description || "",
            maxPrice: project.maxPrice || "",
            estimatedDate: project.estimatedDate || "",
            address: project.address || "",
            city: project.city || "",
            state: project.state || "",
          }
        : {
            name: "",
            description: "",
            maxPrice: "",
            estimatedDate: "",
            address: "",
            city: "",
            state: "",
          },
    ),
    [pdf, setPdf] = useState(null),
    [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  useEffect(() => {
    if (project)
      setV({
        name: project.name || "",
        description: project.description || "",
        maxPrice: project.maxPrice || "",
        estimatedDate: project.estimatedDate || "",
        address: project.address || "",
        city: project.city || "",
        state: project.state || "",
      });
  }, [project?.id]);
  const change = (e) => setV({ ...v, [e.target.name]: e.target.value });
  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const d = new FormData();
      Object.entries(v).forEach(([k, val]) => d.append(k, val));
      if (pdf) d.append("pdf", pdf);
      if (project)
        await api.post("/buyer/projects/" + project.id + "/update/", d);
      else await api.post("/buyer/projects/create/", d);
      onDone();
    } catch (e) {
      setError(problem(e));
    } finally {
      setBusy(false);
    }
  };
  return (
    <section className="form-panel" data-new-project>
      <div className="form-panel-head">
        <div>
          <div className="eyebrow">
            {project ? "EDIT PROJECT" : "NEW OPPORTUNITY"}
          </div>
          <h2>
            {project
              ? "Update your project brief."
              : "Tell makers what you need."}
          </h2>
          <p>A clear brief helps the right partners respond.</p>
        </div>
        <span className="panel-icon">
          <Plus />
        </span>
      </div>
      <form onSubmit={submit} className="project-form">
        {!project && (
          <div className="template-picker">
            <span>Start with a project template</span>
            <div>
              {projectTemplates.map((item) => (
                <button
                  type="button"
                  key={item.name}
                  onClick={() =>
                    setV((x) => ({ ...x, name: x.name || item.name }))
                  }
                >
                  <img src={asset(item.image)} alt="" />
                  <b>{item.name}</b>
                </button>
              ))}
            </div>
          </div>
        )}
        <Field
          label="Project title"
          name="name"
          placeholder="e.g. CNC machined aluminium housing"
          value={v.name}
          onChange={change}
          required
        />
        <label className="field">
          <span>Project description</span>
          <textarea
            name="description"
            rows="4"
            value={v.description}
            onChange={change}
            required
            placeholder="Materials, quantities, tolerances and anything else makers should know"
          />
        </label>
        <div className="form-two">
          <Field
            label="Budget (₹)"
            name="maxPrice"
            type="number"
            min="1"
            value={v.maxPrice}
            onChange={change}
            required
          />
          <Field
            label="Expected completion"
            name="estimatedDate"
            type="date"
            value={v.estimatedDate}
            onChange={change}
            required
          />
        </div>
        <div className="form-two">
          <Field
            label="City"
            name="city"
            value={v.city}
            onChange={change}
            required
          />
          <Field
            label="State"
            name="state"
            value={v.state}
            onChange={change}
            required
          />
        </div>
        <Field
          label="Project address"
          name="address"
          value={v.address}
          onChange={change}
          required
        />
        <label className="upload-box">
          <Upload />
          <span>
            <b>{pdf ? pdf.name : "Attach technical drawing (optional)"}</b>
            <small>PDF file, up to 10 MB</small>
          </span>
          <input
            type="file"
            accept="application/pdf"
            onChange={(e) => setPdf(e.target.files[0])}
          />
        </label>
        {error && <div className="notice notice-error">{error}</div>}
        <Button disabled={busy}>
          {busy
            ? project
              ? "Saving changes…"
              : "Posting project…"
            : project
              ? "Save project changes"
              : "Post project"}
          <ArrowRight size={16} />
        </Button>
        {onCancel && (
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancel
          </Button>
        )}
      </form>
    </section>
  );
}

function MakerProjectList({ projects, busy }) {
  const [search, setSearch] = useState(""),
    [sort, setSort] = useState("newest");
  const filtered = projects.filter((p) =>
    (p.name + " " + p.description).toLowerCase().includes(search.toLowerCase()),
  );
  filtered.sort((a, b) =>
    sort === "low"
      ? Number(a.price || 0) - Number(b.price || 0)
      : sort === "high"
        ? Number(b.price || 0) - Number(a.price || 0)
        : sort === "oldest"
          ? String(a.created_at || "").localeCompare(String(b.created_at || ""))
          : String(b.created_at || "").localeCompare(
              String(a.created_at || ""),
            ),
  );
  if (busy && !projects.length)
    return <div className="empty-state">Loading open projects…</div>;
  return (
    <>
      <div className="toolbar">
        <div className="search-box">
          <Search />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by title or capability"
          />
        </div>
        <select
          className="filter-select"
          aria-label="Sort opportunities"
          value={sort}
          onChange={(e) => setSort(e.target.value)}
        >
          <option value="newest">Newest first</option>
          <option value="oldest">Oldest first</option>
          <option value="low">Budget: low to high</option>
          <option value="high">Budget: high to low</option>
        </select>
        <span>{filtered.length} opportunities</span>
      </div>
      {filtered.length > 0 ? (
        <div className="maker-grid">
          {filtered.map((p) => (
            <article className="maker-project" key={p.id}>
              <div className="maker-project-top">
                <span className="status-pill">Open project</span>
                <span>{[p.city, p.state].filter(Boolean).join(", ")}</span>
              </div>
              <h3>{p.name}</h3>
              <p>{p.description}</p>
              <div className="maker-project-meta">
                <span>
                  <small>Buyer budget</small>
                  <b>{money(p.price)}</b>
                </span>
                <span>
                  <small>Needed by</small>
                  <b>{p.estimatedDate || "Flexible"}</b>
                </span>
                <span>
                  <small>Responses</small>
                  <b>{p.quotation_count ?? 0}</b>
                </span>
              </div>
              {p.pdfUrl && (
                <a
                  href={p.pdfUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="drawing-link"
                >
                  <FileText size={15} /> View buyer drawing
                </a>
              )}
              <Link
                className="button button-primary maker-detail-button"
                to={"/maker-dashboard/projects/" + p.id}
              >
                Review brief and send quotation <ArrowRight size={15} />
              </Link>
            </article>
          ))}
        </div>
      ) : (
        <Empty
          title="No open projects found"
          text={
            search
              ? "Try another search or clear your filter."
              : "Check back soon for new opportunities."
          }
        />
      )}
    </>
  );
}

function MakerOpportunityDetail({
  project,
  projectId,
  loading,
  setToast,
  load,
}) {
  const navigate = useNavigate();
  const [v, setV] = useState({
      amount: "",
      description: "",
      completionDate: "",
    }),
    [pdf, setPdf] = useState(null),
    [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const body = new FormData();
      Object.entries(v).forEach(([k, value]) => body.append(k, value));
      if (pdf) body.append("pdf", pdf);
      await api.post("/maker/projects/" + projectId + "/quotation/", body);
      setToast("Quotation submitted to the buyer.");
      await load();
      navigate("/maker-dashboard/quotations");
    } catch (e) {
      setError(problem(e));
    } finally {
      setBusy(false);
    }
  };
  if (!project && loading)
    return <div className="empty-state">Loading project details…</div>;
  if (!project)
    return (
      <Empty
        title="Opportunity not found"
        text="This project may have closed or already received your quotation."
        action={
          <Link to="/maker-dashboard/projects">Back to opportunities</Link>
        }
      />
    );
  return (
    <div className="detail-layout">
      <article className="detail-card">
        <div className="detail-card-top">
          <span className="status-pill">Open opportunity</span>
          <span className="detail-ref">Project #{project.id}</span>
        </div>
        <h2>{project.name}</h2>
        <p className="detail-description">{project.description}</p>
        <div className="detail-facts">
          <div>
            <small>Buyer budget</small>
            <b>{money(project.price)}</b>
          </div>
          <div>
            <small>Target date</small>
            <b>{project.estimatedDate || "Flexible"}</b>
          </div>
          <div>
            <small>Location</small>
            <b>
              {[project.city, project.state].filter(Boolean).join(", ") ||
                "Not specified"}
            </b>
          </div>
        </div>
        {project.address && (
          <div className="detail-block">
            <small>Delivery / project address</small>
            <p>{project.address}</p>
          </div>
        )}
        {project.pdfUrl && (
          <a
            className="drawing-link"
            href={project.pdfUrl}
            target="_blank"
            rel="noreferrer"
          >
            <FileText size={16} /> Open technical drawing
          </a>
        )}
        {project.owner_details && (
          <div className="detail-block owner-details">
            <small>Project owner · Pro / Premium member access</small>
            <p><b>{project.owner_details.name || "Buyer"}</b></p>
            {project.owner_details.email && <p><a href={"mailto:" + project.owner_details.email}>{project.owner_details.email}</a></p>}
            {project.owner_details.phone && <p><a href={"tel:" + project.owner_details.phone}>{project.owner_details.phone}</a></p>}
          </div>
        )}
        {project.can_view_owner_details && !project.owner_details && (
          <div className="detail-block"><small>Project owner details</small><p>Contact details are not available for this account.</p></div>
        )}
        {!project.can_view_owner_details && (
          <div className="detail-block owner-details-locked">
            <small>Project owner details</small>
            <p>Buyer contact details are available to active Pro and Premium makers.</p>
            <Link to="/subscription">View maker plans</Link>
          </div>
        )}
        <div className="detail-actions">
          <Link
            className="button button-outline"
            to="/maker-dashboard/projects"
          >
            Back to opportunities
          </Link>
        </div>
      </article>
      <section className="form-panel detail-quote-form">
        <div className="eyebrow">SEND YOUR PROPOSAL</div>
        <h2>Prepare a quotation</h2>
        <p>Give the buyer a clear price, schedule and approach.</p>
        <form onSubmit={submit}>
          <Field
            label="Your price (₹)"
            type="number"
            min="1"
            value={v.amount}
            onChange={(e) => setV({ ...v, amount: e.target.value })}
            required
          />
          <Field
            label="Estimated completion"
            type="date"
            value={v.completionDate}
            onChange={(e) => setV({ ...v, completionDate: e.target.value })}
            required
          />
          <label className="field">
            <span>How you’ll approach the work</span>
            <textarea
              rows="5"
              value={v.description}
              onChange={(e) => setV({ ...v, description: e.target.value })}
              required
              placeholder="Relevant machines, materials, process and quality checks"
            />
          </label>
          <label className="upload-box">
            <Upload />
            <span>
              <b>{pdf ? pdf.name : "Attach your quotation PDF (optional)"}</b>
              <small>PDF file</small>
            </span>
            <input
              type="file"
              accept="application/pdf"
              onChange={(e) => setPdf(e.target.files[0])}
            />
          </label>
          {error && <div className="notice notice-error">{error}</div>}
          <Button disabled={busy}>
            {busy ? "Submitting…" : "Submit quotation"}
            <ArrowRight size={16} />
          </Button>
        </form>
      </section>
    </div>
  );
}

function MakerQuotationList({ rows }) {
  return rows?.length ? (
    <div className="quotation-list">
      {rows.map((q) => (
        <Link
          className="quotation-row"
          key={q.quotation_id}
          to={"/maker-dashboard/quotations/" + q.quotation_id}
        >
          <span className="project-symbol">
            <FileText />
          </span>
          <div className="quotation-row-main">
            <b>{q.project_name || "Manufacturing project"}</b>
            <small>
              Buyer: {q.buyer_name || "MachMate buyer"} · Sent{" "}
              {q.created_at
                ? new Date(q.created_at).toLocaleDateString()
                : "recently"}
            </small>
          </div>
          <span className={"status-pill status-" + (q.status || "pending").toLowerCase().replaceAll("_", "-")}>{(q.status || "pending").replaceAll("_", " ")}</span>
          <strong>{money(q.price)}</strong>
          <ArrowRight size={15} />
        </Link>
      ))}
    </div>
  ) : (
    <Empty
      title="No quotations sent yet"
      text="Open an opportunity and submit your first proposal. Your sent quotations will be tracked here."
      action={
        <Link to="/maker-dashboard/projects">
          Browse opportunities <ArrowRight size={15} />
        </Link>
      }
    />
  );
}

function MakerQuotationDetail({ quotation, quotationId, setToast, loading, load }) {
  const navigate = useNavigate();
  const [deleting, setDeleting] = useState(false),
    [counter, setCounter] = useState({ amount: "", completionDate: "", description: "" }),
    [sending, setSending] = useState(false);
  if (!quotation && loading)
    return <div className="empty-state">Loading quotation details…</div>;
  if (!quotation)
    return (
      <Empty
        title="Quotation not found"
        text="This quotation may have been removed."
        action={
          <Link to="/maker-dashboard/quotations">Back to quotations</Link>
        }
      />
    );
  return (
    <div className="detail-layout">
      <article className="detail-card">
        <div className="detail-card-top">
          <span className={"status-pill status-" + (quotation.status || "pending").toLowerCase().replaceAll("_", "-")}>{(quotation.status || "Pending").replaceAll("_", " ")}</span>
          <span className="detail-ref">Quotation #{quotationId}</span>
        </div>
        <div className="eyebrow">YOUR PROPOSAL</div>
        <h2>{quotation.project_name}</h2>
        <p className="detail-description">{quotation.project_description}</p>
        <div className="detail-facts">
          <div>
            <small>Your quotation</small>
            <b>{money(quotation.price)}</b>
          </div>
          <div>
            <small>Completion date</small>
            <b>{quotation.estimated_date || "Not specified"}</b>
          </div>
          <div>
            <small>Project budget</small>
            <b>{money(quotation.project_budget)}</b>
          </div>
        </div>
        <div className="detail-block">
          <small>Project owner</small>
          <p>{quotation.buyer_name || "Private buyer"}</p>
          {quotation.can_view_buyer_details && quotation.buyer_email && <p><a href={"mailto:" + quotation.buyer_email}>{quotation.buyer_email}</a></p>}
          {quotation.can_view_buyer_details && quotation.buyer_phone && <p><a href={"tel:" + quotation.buyer_phone}>{quotation.buyer_phone}</a></p>}
          {!quotation.can_view_buyer_details && <p>Buyer contact details are available to active Pro and Premium makers.</p>}
        </div>
        <div className="detail-block">
          <small>Your proposal notes</small>
          <p>{quotation.description}</p>
        </div>
        {quotation.pdf_quotation && (
          <a
            className="drawing-link"
            href={quotation.pdf_quotation}
            target="_blank"
            rel="noreferrer"
          >
            <FileText size={16} /> Open quotation document
          </a>
        )}
        {quotation.pdf_report && (
          <a
            className="drawing-link"
            href={quotation.pdf_report}
            target="_blank"
            rel="noreferrer"
          >
            <FileText size={16} /> Open buyer drawing
          </a>
        )}
        {quotation.status === "negotiation_requested" && (
          <form className="detail-block counter-offer-form" onSubmit={async (event) => {
            event.preventDefault();
            setSending(true);
            try {
              await api.patch("/maker/quotations/" + quotationId + "/", counter);
              setToast("Your revised quotation was sent to the buyer.");
              load();
            } catch (e) { setToast(problem(e)); }
            finally { setSending(false); }
          }}>
            <small>Buyer requested negotiation · Send a revised offer</small>
            <Field label="Revised price (₹)" type="number" min="1" required value={counter.amount} onChange={(e) => setCounter({ ...counter, amount: e.target.value })} />
            <Field label="Revised completion date" type="date" required value={counter.completionDate} onChange={(e) => setCounter({ ...counter, completionDate: e.target.value })} />
            <label className="field"><span>Revised proposal</span><textarea rows="4" required value={counter.description} onChange={(e) => setCounter({ ...counter, description: e.target.value })} placeholder="Explain your updated price or schedule" /></label>
            <Button disabled={sending}>{sending ? "Sending revised offer…" : "Send revised quotation"}</Button>
          </form>
        )}
        <div className="detail-actions">
          <Link
            className="button button-outline"
            to="/maker-dashboard/quotations"
          >
            Back to quotations
          </Link>
          {quotation.status === "pending" && <button
            className="button button-outline danger-button"
            disabled={deleting}
            onClick={async () => {
              if (!window.confirm("Delete this quotation?")) return;
              setDeleting(true);
              try {
                await api.delete("/maker/quotations/" + quotationId + "/");
                setToast("Quotation deleted.");
                navigate("/maker-dashboard/quotations", { replace: true });
              } catch (e) {
                setToast(problem(e));
                setDeleting(false);
              }
            }}
          >
            {deleting ? "Deleting…" : "Delete quotation"}
          </button>}
        </div>
      </article>
    </div>
  );
}

function DataCards({
  rows,
  titleKey,
  subKey,
  valueKey,
  dateKey,
  fileKey,
  empty,
}) {
  return rows?.length ? (
    <div className="data-list">
      {rows.map((r, i) => (
        <article key={i}>
          <span className="project-symbol">
            <FileText />
          </span>
          <div>
            <b>{r[titleKey] || "Machining project"}</b>
            <small>{r[subKey] || "MachMate activity"}</small>
            {dateKey && (
              <small>
                Completed{" "}
                {r[dateKey]
                  ? new Date(r[dateKey]).toLocaleDateString("en-IN")
                  : "date not set"}
              </small>
            )}
            {fileKey && r[fileKey] && (
              <a
                className="drawing-link"
                href={r[fileKey]}
                target="_blank"
                rel="noreferrer"
              >
                <FileText size={14} /> Open completion report
              </a>
            )}
          </div>
          <strong>{money(r[valueKey])}</strong>
        </article>
      ))}
    </div>
  ) : (
    <Empty title="Nothing here yet" text={empty} />
  );
}
function Empty({ title, text, action }) {
  return (
    <div className="empty-state">
      <div className="empty-illustration" aria-hidden="true">
        <i><Factory /></i>
        <i><Settings /></i>
        <i><Sparkles /></i>
      </div>
      <h3>{title}</h3>
      <p>{text}</p>
      {action}
    </div>
  );
}

function Profile({ user, refresh, setToast }) {
  const [v, setV] = useState({
      name: user.name || "",
      phone: user.phone || "",
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    }),
    [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    const payload = { name: v.name, phone: v.phone };
    if (v.newPassword) {
      payload.currentPassword = v.currentPassword;
      payload.newPassword = v.newPassword;
      payload.confirmPassword = v.confirmPassword;
    }
    try {
      await api.put("/auth/profile/update/", payload);
      await refresh();
      setV((x) => ({
        ...x,
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      }));
      setToast("Profile updated.");
    } catch (e) {
      setError(problem(e));
    } finally {
      setBusy(false);
    }
  };
  return (
    <section className="profile-page">
      <div className="form-panel">
        <div className="eyebrow">ACCOUNT DETAILS</div>
        <h2>Personal information</h2>
        <p>Update how buyers and makers can reach you.</p>
        <form onSubmit={submit}>
          <Field
            label="Full name"
            value={v.name}
            onChange={(e) => setV({ ...v, name: e.target.value })}
            required
          />
          <Field label="Email address" value={user.email || ""} disabled />
          <Field
            label="Phone number"
            value={v.phone}
            onChange={(e) => setV({ ...v, phone: e.target.value })}
            inputMode="numeric"
            maxLength={10}
            required
          />
          <div className="profile-divider" />
          <div>
            <h3>Change password</h3>
            <p>
              Leave the password fields blank to keep your current password.
            </p>
          </div>
          <Field
            label="Current password"
            type="password"
            value={v.currentPassword}
            onChange={(e) => setV({ ...v, currentPassword: e.target.value })}
          />
          <Field
            label="New password"
            type="password"
            value={v.newPassword}
            onChange={(e) => setV({ ...v, newPassword: e.target.value })}
            minLength={8}
          />
          <Field
            label="Confirm new password"
            type="password"
            value={v.confirmPassword}
            onChange={(e) => setV({ ...v, confirmPassword: e.target.value })}
          />
          {error && <div className="notice notice-error">{error}</div>}
          <Button disabled={busy}>
            {busy ? "Saving…" : "Save changes"}
            <Check />
          </Button>
        </form>
      </div>
      {user.referral_code && (
        <article className="detail-card referral-card">
          <div className="eyebrow">INVITE A PARTNER</div>
          <h2>Your referral code</h2>
          <p>Share this code with a new MachMate member.</p>
          <div className="referral-code">{user.referral_code}</div>
          <small>
            Referral rewards are applied when an eligible subscription is
            activated.
          </small>
        </article>
      )}
    </section>
  );
}

const specializations = [
  "CNC Machining",
  "3D Printing",
  "Metal Fabrication",
  "Plastic Molding",
  "Electronics",
  "Assembly",
  "Prototyping",
  "Custom Machinery",
  "VMC Machining",
  "Wire EDM",
  "Laser Cutting",
  "Grinding",
  "Gear Manufacturing",
];
function CompanyProfile({ setToast }) {
  const [v, setV] = useState({
      company_name: "",
      year_established: "",
      company_description: "",
      specializations: [],
      address: "",
      state: "",
      city: "",
      website: "",
    }),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [exists, setExists] = useState(false);
  useEffect(() => {
    api
      .get("/maker/company-details/")
      .then((r) => {
        setV((x) => ({ ...x, ...r.data }));
        setExists(true);
      })
      .catch(() => setExists(false));
  }, []);
  const change = (e) => setV({ ...v, [e.target.name]: e.target.value });
  const toggleSpecialization = (item) =>
    setV((x) => ({
      ...x,
      specializations: x.specializations.includes(item)
        ? x.specializations.filter((i) => i !== item)
        : [...x.specializations, item],
    }));
  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    if (!v.specializations.length) {
      setError("Choose at least one company capability.");
      setBusy(false);
      return;
    }
    try {
      await api({
        method: exists ? "put" : "post",
        url: "/maker/company-details/",
        data: v,
      });
      setExists(true);
      setToast("Company profile saved.");
    } catch (e) {
      setError(problem(e));
    } finally {
      setBusy(false);
    }
  };
  return (
    <section className="form-panel company-panel">
      <div className="eyebrow">YOUR BUSINESS</div>
      <h2>Company profile</h2>
      <p>
        Give buyers a clear picture of your shop, experience and capabilities.
      </p>
      <form onSubmit={submit}>
        <Field
          label="Company name"
          name="company_name"
          value={v.company_name}
          onChange={change}
          required
        />
        <Field
          label="Year established"
          name="year_established"
          type="number"
          value={v.year_established}
          onChange={change}
          required
        />
        <label className="field">
          <span>About your company</span>
          <textarea
            name="company_description"
            rows="4"
            value={v.company_description}
            onChange={change}
            required
          />
        </label>
        <div className="specialization-field">
          <span>Capabilities and specializations</span>
          <div>
            {specializations.map((item) => (
              <label key={item}>
                <input
                  type="checkbox"
                  checked={v.specializations.includes(item)}
                  onChange={() => toggleSpecialization(item)}
                />
                {item}
              </label>
            ))}
          </div>
        </div>
        <div className="form-two">
          <Field
            label="City"
            name="city"
            value={v.city}
            onChange={change}
            required
          />
          <Field
            label="State"
            name="state"
            value={v.state}
            onChange={change}
            required
          />
        </div>
        <Field
          label="Business address"
          name="address"
          value={v.address}
          onChange={change}
          required
        />
        <Field
          label="Website (optional)"
          name="website"
          value={v.website || ""}
          onChange={change}
          placeholder="https://"
        />
        {error && <div className="notice notice-error">{error}</div>}
        <Button disabled={busy}>
          {busy ? "Saving…" : "Save company profile"}
          <Check />
        </Button>
      </form>
    </section>
  );
}

function Plans({ setToast }) {
  const [plan, setPlan] = useState(null),
    [periods, setPeriods] = useState({
      basic: "1_month",
      pro: "1_month",
      premium: "1_month",
    }),
    [loadingPlan, setLoadingPlan] = useState(""),
    [error, setError] = useState(""),
    [history, setHistory] = useState([]),
    [consents, setConsents] = useState({});
  const fetchPlan = useCallback(async () => {
    try {
      const r = await api.get("/subscriptions/user-subscription/");
      setPlan(r.data);
      const h = await api.get("/subscriptions/history/");
      setHistory(h.data.transactions || []);
    } catch (e) {
      setError(problem(e));
    }
  }, []);
  useEffect(() => {
    fetchPlan();
  }, [fetchPlan]);
  const loadRazorpay = () =>
    new Promise((resolve, reject) => {
      if (window.Razorpay) {
        resolve();
        return;
      }
      const prior = document.getElementById("razorpay-checkout");
      if (prior) {
        prior.addEventListener("load", resolve, { once: true });
        prior.addEventListener("error", reject, { once: true });
        return;
      }
      const script = document.createElement("script");
      script.id = "razorpay-checkout";
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.onload = resolve;
      script.onerror = () =>
        reject(
          new Error(
            "Razorpay checkout could not load. Check your connection and try again.",
          ),
        );
      document.body.appendChild(script);
    });
  const buy = async (chosen) => {
    setLoadingPlan(chosen.id);
    setError("");
    try {
      const period = periods[chosen.id];
      if (!consents[chosen.id])
        throw new Error("Please authorize the recurring plan charge before continuing.");
      const { data } = await api.post("/subscriptions/create-payment/", {
        plan: chosen.id,
        period,
      });
      await loadRazorpay();
      if (!data.key_id)
        throw new Error("Payment configuration is missing on the backend.");
      const checkout = new window.Razorpay({
        key: data.key_id,
        amount: data.amount,
        currency: data.currency,
        subscription_id: data.subscription_id,
        name: "MachMate",
        description:
          chosen.name +
          " plan · " +
          billingPeriods.find((x) => x.id === period).label,
        prefill: data.customer || {},
        theme: { color: "#2366e8" },
        handler: async (response) => {
          try {
            await api.post("/subscriptions/verify-payment/", {
              razorpay_subscription_id:
                response.razorpay_subscription_id || data.subscription_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            });
            await fetchPlan();
            setToast(
              "Payment verified. Your " + chosen.name + " plan is active.",
            );
          } catch (e) {
            setError(problem(e));
          }
        },
      });
      checkout.on("payment.failed", (response) =>
        setError(
          response.error?.description ||
            "Payment did not complete. Please try again.",
        ),
      );
      checkout.open();
    } catch (e) {
      setError(e.message || problem(e));
    } finally {
      setLoadingPlan("");
    }
  };
  const cancel = async () => {
    if (
      !window.confirm(
        `Stop automatic renewal? Your plan and credits remain available through ${plan?.end_date || "the paid period"}. No further renewal should be charged.`,
      )
    )
      return;
    setError("");
    try {
      await api.post("/subscriptions/cancel-subscription/", {});
      await fetchPlan();
      setToast("Automatic renewal stopped. Your plan stays active through the paid period.");
    } catch (e) {
      setError(problem(e));
    }
  };
  const active = !!(plan?.is_active && plan?.plan && plan.plan !== "none");
  const canStartPlan = !plan?.auto_renew || !active;
  return (
    <>
      <div className="plans-intro">
        <div className="eyebrow">MAKER SUBSCRIPTIONS</div>
        <h2>Choose the capacity you need.</h2>
        <p>
          Plans are for maker accounts. Pick a plan and billing period to get
          more quotation credits and visibility.
        </p>
        {active && (
          <div className="current-plan">
            <Sparkles />
            <span>
              <small>YOUR CURRENT PLAN</small>
              <b>
                {plan.plan} · {plan.remaining_credits ?? 0} credits · valid to {plan.end_date || "—"}
                <br />
                {plan.cancel_at_cycle_end
                  ? "Auto-renew is off; access remains until the date above."
                  : plan.auto_renew
                    ? `Auto-renews every ${(plan.period || "1_month").replaceAll("_", " ")} until cancelled.`
                    : "Automatic renewal is not active."}
              </b>
            </span>
            <button className="cancel-plan" onClick={cancel}>
              Cancel plan
            </button>
          </div>
        )}
      </div>
      {error && (
        <div className="notice notice-error plan-error">
          {error}
          <button onClick={() => setError("")}>
            <X size={15} />
          </button>
        </div>
      )}
      <div className="plan-grid">
        {planCatalog.map((item) => {
          const period = periods[item.id],
            price = planPrices[item.id][period],
            months = billingPeriods.find((x) => x.id === period).months;
          const current = plan?.plan === item.id;
          return (
            <article
              className={item.recommended ? "recommended-plan" : ""}
              key={item.id}
            >
              {item.recommended && (
                <span className="recommended-label">MOST POPULAR</span>
              )}
              <span className="status-pill">
                {current && active ? "Current plan" : "MAKER PLAN"}
              </span>
              <h3>{item.name}</h3>
              <label className="field plan-period">
                <span>Billing period</span>
                <select
                  value={period}
                  onChange={(e) =>
                    (setPeriods({ ...periods, [item.id]: e.target.value }),
                    setConsents({ ...consents, [item.id]: false }))
                  }
                >
                  {billingPeriods.map((p) => (
                    <option value={p.id} key={p.id}>
                      {p.label}
                    </option>
                  ))}
                </select>
              </label>
              <div className="plan-price">
                {money(price / 100)}
                <small>
                  {" "}
                  total for {months} month{months > 1 ? "s" : ""}
                </small>
              </div>
              <p>{money(Math.round(price / 100 / months))} per month</p>
              <div className="plan-feature-list">
                {item.features.map((text) => (
                  <small key={text}>
                    <Check size={15} />
                    {text}
                  </small>
                ))}
              </div>
              <label style={{ display: "flex", gap: 9, alignItems: "flex-start", margin: "14px 0", fontSize: 14, lineHeight: 1.45 }}>
                <input type="checkbox" checked={!!consents[item.id]} disabled={!canStartPlan || !!loadingPlan}
                  onChange={(e) => setConsents({ ...consents, [item.id]: e.target.checked })} />
                <span>I authorize Razorpay to charge {money(price / 100)} every {months} month{months > 1 ? "s" : ""} for this plan until I cancel. The first charge is today.</span>
              </label>
              <Button
                disabled={!!loadingPlan || (current && active) || !canStartPlan || !consents[item.id]}
                variant={item.recommended ? "primary" : "outline"}
                onClick={() => buy(item)}
              >
                {loadingPlan === item.id
                  ? "Opening secure checkout…"
                  : current && active
                    ? "Current plan"
                    : "Choose " + item.name}
                <ArrowRight size={15} />
              </Button>
            </article>
          );
        })}
      </div>
      <p className="plan-footnote">
        Payments are processed securely by Razorpay. Your plan renews automatically on the selected billing cycle until cancelled at cycle end. MachMate emails you when setup starts, a payment succeeds, a renewal needs attention, or renewal is cancelled.
      </p>
      {history.length > 0 && <section className="plan-history" style={{ marginTop: 26 }}>
        <h3>Payment activity</h3>
        <div style={{ display: "grid", gap: 8 }}>
          {history.slice(0, 12).map((entry, index) => <div key={entry.payment_id || entry.order_id || index}
            style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", gap: 8, padding: "12px 14px", border: "1px solid #e2e8f0", borderRadius: 12 }}>
            <span><b>{entry.plan}{entry.period ? ` · ${entry.period.replace("_", " ")}` : ""}</b><small style={{ display: "block", opacity: .7 }}>{entry.created_at}</small></span>
            <span>{entry.amount ? money(entry.amount) : "—"} · {entry.status}</span>
          </div>)}
        </div>
      </section>}
    </>
  );
}

function pdfText(value) {
  return String(value ?? "")
    .replace(/₹/g, "INR ")
    .normalize("NFKD")
    .replace(/[^\x20-\x7E]/g, "?")
    .replace(/[\\()]/g, (char) => `\\${char}`);
}

function downloadReceiptPdf(entry, user) {
  const amount = `INR ${Number(entry.amount || 0).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  const receiptNo = entry.payment_id || entry.reference || entry.order_id || "Not available";
  const lines = [
    ["MACHMATE", 34, 750, 21, "0.10 0.20 0.29"],
    ["PAYMENT RECEIPT", 34, 718, 12, "0.18 0.40 0.82"],
    ["Receipt reference", 34, 668, 10, "0.40 0.46 0.51"],
    [receiptNo, 34, 648, 12, "0.10 0.16 0.21"],
    ["Issued to", 34, 602, 10, "0.40 0.46 0.51"],
    [user?.name || "MachMate account holder", 34, 582, 12, "0.10 0.16 0.21"],
    [user?.email || "", 34, 563, 10, "0.40 0.46 0.51"],
    ["Plan", 34, 510, 10, "0.40 0.46 0.51"],
    [`${String(entry.plan || "Plan").toUpperCase()}${entry.period ? `  /  ${entry.period.replaceAll("_", " ")}` : ""}`, 34, 491, 13, "0.10 0.16 0.21"],
    ["Payment date", 34, 447, 10, "0.40 0.46 0.51"],
    [entry.created_at || "Not available", 34, 428, 12, "0.10 0.16 0.21"],
    ["Payment status", 34, 384, 10, "0.40 0.46 0.51"],
    ["PAID", 34, 365, 12, "0.12 0.48 0.31"],
    ["Amount paid", 34, 306, 10, "0.40 0.46 0.51"],
    [amount, 34, 277, 24, "0.10 0.16 0.21"],
    ["Payment ID", 34, 224, 10, "0.40 0.46 0.51"],
    [entry.payment_id || "Not available", 34, 205, 11, "0.10 0.16 0.21"],
    ["This receipt confirms payment recorded by MachMate. Razorpay processes the payment securely.", 34, 127, 9, "0.40 0.46 0.51"],
    ["Generated " + new Date().toLocaleString("en-IN"), 34, 108, 9, "0.40 0.46 0.51"],
  ];
  const commands = ["0.94 0.96 0.98 rg 20 20 555 802 re f", "1 1 1 rg 34 34 527 774 re f", "0.86 0.89 0.92 RG 34 34 527 774 re S"];
  lines.forEach(([textValue, x, y, size, color]) => {
    commands.push(`${color} rg BT /F1 ${size} Tf ${x} ${y} Td (${pdfText(textValue)}) Tj ET`);
  });
  commands.push("0.86 0.89 0.92 RG 34 334 m 561 334 l S");
  const stream = commands.join("\n");
  const objects = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>",
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
    `<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`,
  ];
  let pdfDocument = "%PDF-1.4\n";
  const offsets = [0];
  objects.forEach((object, index) => {
    offsets.push(new TextEncoder().encode(pdfDocument).length);
    pdfDocument += `${index + 1} 0 obj\n${object}\nendobj\n`;
  });
  const xrefOffset = new TextEncoder().encode(pdfDocument).length;
  pdfDocument += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  offsets.slice(1).forEach((offset) => {
    pdfDocument += `${String(offset).padStart(10, "0")} 00000 n \n`;
  });
  pdfDocument += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;
  const blob = new Blob([pdfDocument], { type: "application/pdf" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = `MachMate-receipt-${pdfText(receiptNo).replace(/[^a-zA-Z0-9-]/g, "-")}.pdf`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}

function Billing({ user }) {
  const [subscription, setSubscription] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [filter, setFilter] = useState("all");
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState("");
  const load = useCallback(async () => {
    setBusy(true);
    setError("");
    try {
      const [planResult, historyResult] = await Promise.all([
        api.get("/subscriptions/user-subscription/").catch(() => ({ data: null })),
        api.get("/subscriptions/history/"),
      ]);
      setSubscription(planResult.data);
      setTransactions(historyResult.data.transactions || []);
    } catch (err) {
      setError(problem(err));
    } finally {
      setBusy(false);
    }
  }, []);
  useEffect(() => { load(); }, [load]);
  const successful = transactions.filter((item) => item.status === "success");
  const totalPaid = successful.reduce((sum, item) => sum + Number(item.amount || 0), 0);
  const visible = transactions.filter((item) => {
    if (filter === "paid") return item.status === "success";
    if (filter === "attention") return item.status !== "success";
    return true;
  });
  const statusLabel = (status) => ({
    success: "Paid", authorization_pending: "Checkout started", pending: "Pending",
    "subscription.pending": "Payment retry pending", "subscription.halted": "Renewal halted",
    cancellation_scheduled: "Renewal cancelled", "subscription.cancelled": "Subscription ended",
  })[status] || String(status || "Unknown").replaceAll("_", " ");
  return (
    <section className="billing-page">
      <div className="billing-summary-grid">
        <article className="billing-summary-card">
          <span className="billing-summary-icon"><CreditCard size={20} /></span>
          <small>Current plan</small>
          <b>{subscription?.is_active ? `${subscription.plan} plan` : "No active plan"}</b>
          <p>{subscription?.is_active ? `${subscription.remaining_credits ?? 0} credits available` : "Your payment records will appear below."}</p>
        </article>
        <article className="billing-summary-card">
          <span className="billing-summary-icon"><CalendarDays size={20} /></span>
          <small>Renewal</small>
          <b>{subscription?.is_active ? (subscription.cancel_at_cycle_end ? "Auto-renew off" : subscription.auto_renew ? "Automatic renewal on" : "No renewal") : "—"}</b>
          <p>{subscription?.is_active ? `Paid through ${subscription.end_date || "—"}` : "No current billing cycle"}</p>
        </article>
        <article className="billing-summary-card">
          <span className="billing-summary-icon"><ReceiptText size={20} /></span>
          <small>Total paid</small>
          <b>{money(totalPaid)}</b>
          <p>{successful.length} successful payment{successful.length === 1 ? "" : "s"} recorded</p>
        </article>
      </div>

      <div className="billing-history-head">
        <div><h2>Transactions & receipts</h2><p>Plan purchases, renewals, payment updates and cancellation records.</p></div>
        <button className="billing-refresh" onClick={load} disabled={busy}><ArrowDown size={15} /> Refresh</button>
      </div>
      {error && <div className="notice notice-error">{error}</div>}
      <div className="billing-filters" role="group" aria-label="Filter transactions">
        {[["all", "All activity"], ["paid", "Successful payments"], ["attention", "Other updates"]].map(([id, label]) =>
          <button key={id} className={filter === id ? "selected" : ""} onClick={() => setFilter(id)}>{label}</button>)}
      </div>
      {busy && !transactions.length ? <div className="empty-state">Loading billing history…</div> : visible.length ? (
        <div className="billing-transaction-list">
          {visible.map((entry, index) => {
            const paid = entry.status === "success";
            return <article className="billing-transaction" key={entry.payment_id || entry.order_id || index}>
              <span className={`billing-transaction-icon ${paid ? "paid" : "updated"}`}>{paid ? <Check size={18} /> : <ReceiptText size={18} />}</span>
              <div className="billing-transaction-main">
                <div className="billing-title-line"><b>{entry.plan ? `${String(entry.plan).charAt(0).toUpperCase()}${String(entry.plan).slice(1)} plan` : "Subscription update"}{entry.period ? ` · ${entry.period.replaceAll("_", " ")}` : ""}</b><span className={`billing-status ${paid ? "paid" : "other"}`}>{statusLabel(entry.status)}</span></div>
                <small>{new Date(entry.created_at).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}</small>
                <small className="billing-reference">Reference: {entry.reference || "Not available"}</small>
              </div>
              <strong className="billing-amount">{Number(entry.amount) > 0 ? money(entry.amount) : "—"}</strong>
              {paid && entry.receipt_available && <button className="receipt-download" onClick={() => downloadReceiptPdf(entry, user)}><Download size={15} /> Receipt PDF</button>}
            </article>;
          })}
        </div>
      ) : <Empty title={transactions.length ? "No matching activity" : "No transactions yet"}
        text={transactions.length ? "Choose another filter to see more billing events." : "Successful plan payments and renewal updates will be listed here."}
        action={user?.role === "maker" && !transactions.length ? <Link to="/subscription">View plans <ArrowRight size={15} /></Link> : null} />}
      <p className="billing-note">PDF receipts are available for payments confirmed by Razorpay. Payment card details are never stored by MachMate.</p>
    </section>
  );
}

const policyCopy = {
  "Terms and conditions": [
    "MachMate connects buyers who post machining and manufacturing requirements with independent makers who may submit quotations. MachMate is a marketplace intermediary and does not manufacture, inspect or deliver the work itself.",
    "Users must provide accurate account and project information, protect their login details and use the platform lawfully. Buyers and makers are responsible for agreeing scope, specifications, timelines, payment and delivery directly with each other.",
    "Quotations are proposals from independent makers. A buyer’s acceptance creates a project relationship with that maker. MachMate does not guarantee that a project will receive a quotation or that a particular result will be achieved.",
    "Subscription plans apply to maker accounts. Digital plan access and quotation credits are provisioned after payment verification. Contact MachMate support for account or billing questions.",
  ],
  "Privacy policy": [
    "MachMate uses the account, business and project information you submit to provide the marketplace, show relevant project information to buyers and makers, and support account and payment operations.",
    "Information may be shared with the other party to a project so they can review a brief or quotation. Payments are handled through Razorpay; MachMate does not store full payment card details.",
    "You can request help with your account information by contacting support. We use service providers needed to operate the platform and retain records for service, security and legal purposes.",
  ],
  "Shipping policy": [
    "MachMate is a digital marketplace and does not sell or ship physical goods. Subscription features and account access are delivered online after payment verification.",
    "Manufacturing parts, samples and project deliverables are arranged directly between buyers and makers. Delivery terms should be agreed in the project and quotation.",
  ],
  "Cancellation and refunds": [
    "Maker subscriptions renew automatically on the billing cycle selected at checkout. You can turn off renewal from Plans; your access and remaining credits stay available through the already paid period. Contact support if a payment was duplicated or a plan was not activated after a successful payment.",
    "Project owners can remove an active project before accepting a quotation. The platform blocks deletion when a quotation has already been accepted. After acceptance, buyers and makers should resolve project changes directly with each other.",
    "For help with a payment or project issue, contact support with your account email and relevant project or payment reference.",
  ],
};
function InfoPage({ title }) {
  const contact = title === "Contact MachMate",
    [form, setForm] = useState({
      name: "",
      email: "",
      subject: "",
      message: "",
    }),
    [busy, setBusy] = useState(false),
    [status, setStatus] = useState(null);
  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setStatus(null);
    try {
      await api.post("/contact/", form);
      setStatus({
        ok: true,
        text: "Message sent. The MachMate team will follow up.",
      });
      setForm({ name: "", email: "", subject: "", message: "" });
    } catch (e) {
      setStatus({
        ok: false,
        text:
          problem(e) + " You can email machmate.contact@gmail.com directly.",
      });
    } finally {
      setBusy(false);
    }
  };
  return (
    <>
      <PublicHeader />
      <main className="info-page wrap">
        <div className="eyebrow">MACHMATE INFORMATION</div>
        <h1>{title}</h1>
        {contact ? (
          <div className="contact-layout">
            <section className="detail-card">
              <h2>Talk to our team</h2>
              <p>
                Questions about an account, project, quotation or maker plan?
                Send us a note.
              </p>
              <div className="contact-method">
                <b>Email</b>
                <a href="mailto:machmate.contact@gmail.com">
                  machmate.contact@gmail.com
                </a>
              </div>
              <div className="contact-method">
                <b>Phone</b>
                <a href="tel:+919974486076">+91 99744 86076</a>
              </div>
              <small>
                Business hours: Monday–Saturday, 6:00 AM–11:00 PM; Sunday, 11:00
                AM–5:00 PM.
              </small>
            </section>
            <section className="form-panel">
              <h2>Send a message</h2>
              <form onSubmit={submit}>
                <Field
                  label="Your name"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  required
                />
                <Field
                  label="Email address"
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  required
                />
                <Field
                  label="Subject"
                  value={form.subject}
                  onChange={(e) =>
                    setForm({ ...form, subject: e.target.value })
                  }
                  required
                />
                <label className="field">
                  <span>Message</span>
                  <textarea
                    rows="5"
                    value={form.message}
                    onChange={(e) =>
                      setForm({ ...form, message: e.target.value })
                    }
                    required
                  />
                </label>
                {status && (
                  <div
                    className={
                      "notice " +
                      (status.ok ? "notice-success" : "notice-error")
                    }
                  >
                    {status.text}
                  </div>
                )}
                <Button disabled={busy}>
                  {busy ? "Sending…" : "Send message"}
                  <ArrowRight size={15} />
                </Button>
              </form>
            </section>
          </div>
        ) : (
          <div className="policy-content">
            {(policyCopy[title] || []).map((paragraph, i) => (
              <section key={i}>
                <h2>
                  {[
                    "About MachMate",
                    "How the service works",
                    "Your information",
                    "Service details",
                  ][i] || "Important information"}
                </h2>
                <p>{paragraph}</p>
              </section>
            ))}
            <div className="policy-support">
              Questions about this page?{" "}
              <Link to="/contact">Contact MachMate support</Link>.
            </div>
          </div>
        )}
      </main>
      <Footer />
    </>
  );
}

export default App;
