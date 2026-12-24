import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { ArrowRight, Bookmark, BookmarkCheck, Check, Factory, FileText, Plus, Search, ShieldCheck, Upload } from "lucide-react";
import { api, asset, problem, money } from "../lib/api.js";
import { Button, Field, Empty } from "../components/ui.jsx";
import { QuotationListSkeleton } from "../components/Skeletons.jsx";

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
    [busy, setBusy] = useState(true),
    [compareIds, setCompareIds] = useState([]);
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
        <ProjectActivityTimeline projectId={projectId} />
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
          <QuotationListSkeleton />
        ) : quotes.length ? (
          <>
          {compareIds.length > 1 && <div className="quote-comparison">
            <div className="quote-comparison-heading"><div><div className="eyebrow">SIDE BY SIDE</div><h3>Quotation comparison</h3><p>Compare price, delivery and proposal details.</p></div><button className="button button-outline" onClick={() => setCompareIds([])}>Clear</button></div>
            <div className="quote-comparison-grid">{quotes.filter((q) => compareIds.includes(q.quotation_id)).map((q) => <article key={q.quotation_id}>
              <b>{q.maker_name || "MachMate maker"}</b><span><small>Price</small><strong>{money(q.price)}</strong></span><span><small>Estimated delivery</small><strong>{q.estimated_date || "Not specified"}</strong></span><span><small>Status</small><strong>{(q.status || "pending").replaceAll("_", " ")}</strong></span>{q.pdf_quotation && <a href={q.pdf_quotation} target="_blank" rel="noreferrer"><FileText size={14}/> Quotation PDF</a>}
            </article>)}</div>
          </div>}
          {quotes.map((q) => (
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
              <label className="compare-toggle"><input type="checkbox" checked={compareIds.includes(q.quotation_id)} disabled={!compareIds.includes(q.quotation_id) && compareIds.length >= 3} onChange={(e) => setCompareIds((current) => e.target.checked ? [...current, q.quotation_id] : current.filter((id) => id !== q.quotation_id))} /> Compare quotation</label>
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
          ))}
          </>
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

function MakerProjectList({ projects, busy, setToast }) {
  const location = useLocation();
  const params = new URLSearchParams(location.search);
  const [search, setSearch] = useState(params.get("search") || ""),
    [sort, setSort] = useState(params.get("sort") || "newest"),
    [saved, setSaved] = useState(() => new Set(projects.filter((p) => p.is_saved).map((p) => p.id)));
  useEffect(() => { const next = new URLSearchParams(location.search); setSearch(next.get("search") || ""); setSort(next.get("sort") || "newest"); }, [location.search]);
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
        {search.trim() && <button className="button button-outline saved-search-action" onClick={async () => {
          const name = window.prompt("Name this saved search", search.trim());
          if (!name?.trim()) return;
          try { await api.post("/maker/saved-searches/", { name: name.trim(), query: search.trim(), sort }); setToast("Search saved."); }
          catch (error) { setToast(problem(error)); }
        }}>Save search</button>}
      </div>
      {filtered.length > 0 ? (
        <div className="maker-grid">
          {filtered.map((p) => (
            <article className="maker-project" key={p.id}>
              <div className="maker-project-top">
                <span className="status-pill">Open project</span>
                <span>{[p.city, p.state].filter(Boolean).join(", ")}</span>
                <button className="save-project-button" aria-label={saved.has(p.id) ? "Remove saved project" : "Save project"} title={saved.has(p.id) ? "Remove saved project" : "Save project"} onClick={async () => {
                  const wasSaved = saved.has(p.id);
                  try { if (wasSaved) await api.delete(`/maker/projects/${p.id}/save/`); else await api.post("/maker/saved-projects/", { work_id: p.id }); setSaved((current) => { const next = new Set(current); wasSaved ? next.delete(p.id) : next.add(p.id); return next; }); setToast(wasSaved ? "Project removed from saved projects." : "Project saved."); }
                  catch (error) { setToast(problem(error)); }
                }}>{saved.has(p.id) ? <BookmarkCheck size={18}/> : <Bookmark size={18}/>}</button>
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
                  <small>Other quotations</small>
                  <b>{p.can_view_competitor_quotes ? (p.quotation_count ?? 0) : "Premium"}</b>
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

function ProjectActivityTimeline({ projectId }) {
  const [events, setEvents] = useState([]), [busy, setBusy] = useState(true), [error, setError] = useState("");
  useEffect(() => { let active = true; setBusy(true); api.get(`/buyer/projects/${projectId}/activity/`).then(({ data }) => { if (active) setEvents(data.events || []); }).catch((e) => { if (active) setError(problem(e)); }).finally(() => { if (active) setBusy(false); }); return () => { active = false; }; }, [projectId]);
  return <section className="project-timeline"><div className="eyebrow">PROJECT ACTIVITY</div><h3>Timeline</h3>{busy ? <p>Loading activity…</p> : error ? <p>{error}</p> : events.length ? <ol>{events.map((event, index) => <li key={`${event.event_type}-${event.created_at}-${index}`}><span className="timeline-dot"/><div><b>{event.detail || event.event_type.replaceAll("_", " ")}</b><small>{event.created_at ? new Date(event.created_at).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" }) : ""}</small></div></li>)}</ol> : <p>Activity will appear as this project progresses.</p>}</section>;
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
        <ProjectActivityTimeline projectId={projectId} />
        {!project.can_view_owner_details && (
          <div className="detail-block owner-details-locked">
            <small>Project owner details</small>
            <p>Buyer contact details are available to active Pro and Premium makers.</p>
            <Link to="/subscription">View maker plans</Link>
          </div>
        )}
        <section className="competitor-quotes">
          <div className="competitor-quotes-heading">
            <div><h3>Other makers’ quotations</h3><p>Compare proposals submitted for this project.</p></div>
            {project.can_view_competitor_quotes && <span>{project.competitor_quotes?.length || 0}</span>}
          </div>
          {project.can_view_competitor_quotes ? (
            project.competitor_quotes?.length ? <div className="competitor-quote-list">
              {project.competitor_quotes.map((quote) => <article key={quote.quotation_id}>
                <div className="competitor-quote-top"><b>{quote.company_name || quote.maker_name || "Manufacturing partner"}</b><strong>{money(quote.price)}</strong></div>
                <small>Delivery: {quote.estimated_date || "Not specified"} · Submitted {quote.created_at ? new Date(quote.created_at).toLocaleDateString("en-IN") : "recently"}</small>
                {quote.description && <p>{quote.description}</p>}
                {quote.pdf_quotation && <a href={quote.pdf_quotation} target="_blank" rel="noreferrer"><FileText size={14} /> View quotation PDF</a>}
              </article>)}
            </div> : <p className="competitor-empty">No other quotations have been submitted yet.</p>
          ) : <div className="competitor-locked"><ShieldCheck size={18} /><p>Comparing other makers’ quotations is a Premium feature.</p><Link to="/subscription">Explore Premium <ArrowRight size={14} /></Link></div>}
        </section>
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
        {!project.can_submit_quotation ? (
          <div className="quotation-plan-locked"><ShieldCheck size={19} /><p>An active plan with quotation credits is required to send a quotation.</p><Link to="/subscription">View plans <ArrowRight size={14} /></Link></div>
        ) : <form onSubmit={submit}>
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
        </form>}
      </section>
    </div>
  );
}

export { ProjectList, BuyerProjectDetail, NewProject, MakerProjectList, MakerOpportunityDetail, ProjectActivityTimeline };
