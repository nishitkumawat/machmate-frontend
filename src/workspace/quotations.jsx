import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, FileText } from "lucide-react";
import { api, problem, money } from "../lib/api.js";
import { Button, Empty } from "../components/ui.jsx";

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

export { MakerQuotationList, MakerQuotationDetail, DataCards };
