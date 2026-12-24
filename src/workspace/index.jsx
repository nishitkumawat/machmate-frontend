import { useCallback, useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { ArrowRight, Bookmark, CircleHelp, ClipboardList, Factory, FileText, Gauge, LogOut, Menu, Plus, ReceiptText, Sparkles, UserRound, X } from "lucide-react";
import { api, problem } from "../lib/api.js";
import { Brand, Button } from "../components/ui.jsx";
import { ProjectList, BuyerProjectDetail, NewProject, MakerProjectList, MakerOpportunityDetail } from "./projects.jsx";
import { MakerQuotationList, MakerQuotationDetail, DataCards } from "./quotations.jsx";
import { Profile, CompanyProfile } from "./account.jsx";
import { Plans, Billing } from "./billing.jsx";
import { WorkspaceSkeleton } from "../components/Skeletons.jsx";
import { MakerSavedItems } from "./saved.jsx";

function Workspace({ user, refresh, signOut, initialTab }) {
  const navigate = useNavigate(),
    location = useLocation(),
    { projectId, quotationId } = useParams();
  const [tab, setTabState] = useState(initialTab || "Overview"),
    [projects, setProjects] = useState([]),
    [quotes, setQuotes] = useState([]),
    [busy, setBusy] = useState(true),
    [toast, setToast] = useState(""),
    [menuOpen, setMenuOpen] = useState(false),
    [makerProfileReady, setMakerProfileReady] = useState(null);
  const role = user?.role;
  const profilePath = role === "maker" ? "/maker-dashboard/profile" : "/dashboard/profile";
  const isMakerPath =
    location.pathname.startsWith("/maker-dashboard") ||
    location.pathname.startsWith("/project/");
  useEffect(() => {
    if (role !== "maker") { setMakerProfileReady(true); return; }
    let active = true;
    setMakerProfileReady(null);
    api.get("/maker/company-details/").then(({ data }) => {
      const ready = Boolean(data?.company_name && data?.year_established && data?.company_description && data?.address && data?.state && data?.city && Array.isArray(data?.specializations) && data.specializations.length);
      if (active) setMakerProfileReady(ready);
    }).catch((error) => {
      if (!active) return;
      if (error.response?.status === 404) setMakerProfileReady(false);
      else { setMakerProfileReady(true); setToast(problem(error)); }
    });
    return () => { active = false; };
  }, [role]);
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
    if (role === "maker" && makerProfileReady === false && location.pathname !== "/maker-dashboard/company") {
      navigate("/maker-dashboard/company", { replace: true });
      return;
    }
    setTabState(initialTab || (role === "maker" ? "Find projects" : "Overview"));
  }, [user, role, isMakerPath, location.pathname, initialTab, navigate, makerProfileReady]);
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
          "Saved items": "/maker-dashboard/saved",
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
  if (role === "maker" && makerProfileReady === null)
    return <div className="loading"><div className="spinner" /><span>Checking your company profile</span></div>;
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
          "Saved items",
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
    "Saved items": <Bookmark />,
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
          <Link
            className="icon-button"
            title="Profile"
            aria-label="Open profile"
            to={profilePath}
          >
            <UserRound />
          </Link>
        </header>
        <div className="work-content">
          {busy ? <WorkspaceSkeleton /> : <>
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
              signOut,
              projectId,
              quotationId,
            }}
          />
          </>}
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
  signOut,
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
    return <MakerProjectList projects={projects} busy={busy} setToast={setToast} />;
  if (tab === "Saved items") return <MakerSavedItems setToast={setToast} />;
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
    return <Profile user={user} refresh={refresh} setToast={setToast} signOut={signOut} />;
  if (tab === "Company profile") return <CompanyProfile setToast={setToast} onComplete={() => { setMakerProfileReady(true); setTab("Find projects"); }} />;
  if (tab === "Plans") return <Plans setToast={setToast} />;
  if (tab === "Billing") return <Billing user={user} />;
  return null;
}

export { Workspace };
