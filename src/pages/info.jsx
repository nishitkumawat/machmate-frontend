import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { api, problem } from "../lib/api.js";
import { Button, Field } from "../components/ui.jsx";
import { PublicHeader, Footer } from "./public.jsx";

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
                <a href="tel:+917069513411">+91 7069 513411</a>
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

export { InfoPage };
