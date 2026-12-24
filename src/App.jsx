import { useCallback, useEffect, useState } from "react";
import { Link, Navigate, Route, Routes, useLocation, useNavigate } from "react-router-dom";
import { ArrowLeft, ArrowRight, Settings } from "lucide-react";
import { api } from "./lib/api.js";
import { Home } from "./pages/public.jsx";
import { AuthPage } from "./pages/auth.jsx";
import { InfoPage } from "./pages/info.jsx";
import { Workspace } from "./workspace/index.jsx";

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
      <Route path="/maker-dashboard/saved" element={<Workspace user={user} refresh={refresh} signOut={signOut} initialTab="Saved items" />} />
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

export default App;
