import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, Bookmark, Search, Trash2 } from "lucide-react";
import { api, money, problem } from "../lib/api.js";
import { Empty } from "../components/ui.jsx";

function MakerSavedItems({ setToast }) {
  const [projects, setProjects] = useState([]), [searches, setSearches] = useState([]), [busy, setBusy] = useState(true), [error, setError] = useState("");
  const navigate = useNavigate();
  const load = useCallback(async () => {
    setBusy(true); setError("");
    try { const [p, s] = await Promise.all([api.get("/maker/saved-projects/"), api.get("/maker/saved-searches/")]); setProjects(p.data.projects || []); setSearches(s.data.searches || []); }
    catch (e) { setError(problem(e)); }
    finally { setBusy(false); }
  }, []);
  useEffect(() => { load(); }, [load]);
  if (busy) return <div className="saved-loading"><div className="skeleton-line"/><div className="skeleton-card"/><div className="skeleton-card"/></div>;
  if (error) return <div className="notice notice-error">{error}</div>;
  return <div className="saved-page">
    <section><div className="work-section-head"><div><h2>Saved projects</h2><p>Keep opportunities handy while you review your next move.</p></div></div>
      {projects.length ? <div className="maker-grid">{projects.map((p) => <article className="maker-project saved-project-card" key={p.id}><div className="maker-project-top"><span className={p.is_open ? "status-pill" : "status-pill status-closed"}>{p.is_open ? "Open project" : "No longer open"}</span><span>{[p.city, p.state].filter(Boolean).join(", ")}</span></div><h3>{p.name}</h3><p>{p.description}</p><div className="maker-project-meta"><span><small>Buyer budget</small><b>{money(p.price)}</b></span><span><small>Other quotations</small><b>{p.quotation_count ?? "—"}</b></span></div><div className="saved-card-actions"><Link className="button button-primary" to={`/maker-dashboard/projects/${p.id}`}>View project <ArrowRight size={15}/></Link><button className="button button-outline" onClick={async () => { try { await api.delete(`/maker/projects/${p.id}/save/`); setProjects((list) => list.filter((item) => item.id !== p.id)); setToast("Project removed from saved items."); } catch (e) { setToast(problem(e)); } }}><Trash2 size={15}/> Remove</button></div></article>)}</div> : <Empty title="No saved projects" text="Use the bookmark button on an opportunity to save it here." action={<Link to="/maker-dashboard/projects">Browse projects <ArrowRight size={15}/></Link>}/>}
    </section>
    <section className="saved-search-section"><div className="work-section-head"><div><h2>Saved searches</h2><p>Return to a search using its saved text and sort order.</p></div></div>
      {searches.length ? <div className="saved-search-list">{searches.map((s) => <article key={s.id}><span className="saved-search-icon"><Search size={18}/></span><div><b>{s.name}</b><small>{s.query || "All opportunities"} · {({ newest: "Newest", oldest: "Oldest", low: "Lowest budget", high: "Highest budget" })[s.sort] || s.sort}</small></div><button className="button button-outline" onClick={() => navigate(`/maker-dashboard/projects?search=${encodeURIComponent(s.query || "")}&sort=${encodeURIComponent(s.sort || "newest")}`)}>Open search <ArrowRight size={14}/></button><button className="saved-search-delete" aria-label={`Delete ${s.name}`} onClick={async () => { try { await api.delete(`/maker/saved-searches/${s.id}/`); setSearches((list) => list.filter((item) => item.id !== s.id)); setToast("Saved search deleted."); } catch (e) { setToast(problem(e)); } }}><Trash2 size={16}/></button></article>)}</div> : <div className="saved-search-empty"><Search size={19}/><span>No saved searches yet. Search opportunities and choose “Save search”.</span></div>}
    </section>
  </div>;
}

export { MakerSavedItems };
