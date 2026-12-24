import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, CalendarDays, Check, CreditCard, Download, ReceiptText, Sparkles, X } from "lucide-react";
import { api, problem, money } from "../lib/api.js";
import { planCatalog, billingPeriods, planPrices } from "../data/plans.js";
import { Button, Empty } from "../components/ui.jsx";
import { BillingSkeleton } from "../components/Skeletons.jsx";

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
    [consents, setConsents] = useState({}),
    [loadingPlanInfo, setLoadingPlanInfo] = useState(true);
  const fetchPlan = useCallback(async () => {
    try {
      const r = await api.get("/subscriptions/user-subscription/");
      setPlan(r.data);
      const h = await api.get("/subscriptions/history/");
      setHistory(h.data.transactions || []);
    } catch (e) {
      setError(problem(e));
    } finally {
      setLoadingPlanInfo(false);
    }
  }, []);
  useEffect(() => {
    fetchPlan();
  }, [fetchPlan]);
  if (loadingPlanInfo) return <BillingSkeleton />;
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
            {plan.cancel_at_cycle_end ? <span className="renewal-cancelled-label">Renewal stopped · access through {plan.end_date}</span> : <button className="cancel-plan" onClick={cancel}>Cancel plan</button>}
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
    success: "Paid", pending: "Payment pending", failed: "Renewal halted",
    cancelled: "Renewal cancelled",
  })[status] || String(status || "Unknown").replaceAll("_", " ");
  if (busy) return <BillingSkeleton />;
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
        {user?.role === "maker" && <Link className="button button-outline" to="/subscription">Manage plan <ArrowRight size={15}/></Link>}
      </div>
      {error && <div className="notice notice-error">{error}</div>}
      <div className="billing-filters" role="group" aria-label="Filter transactions">
        {[["all", "All activity"], ["paid", "Successful payments"], ["attention", "Other updates"]].map(([id, label]) =>
          <button key={id} className={filter === id ? "selected" : ""} onClick={() => setFilter(id)}>{label}</button>)}
      </div>
      {visible.length ? (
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

export { Plans, Billing };
