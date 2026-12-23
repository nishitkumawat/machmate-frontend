import { Link } from "react-router-dom";
import { Factory, Settings, Sparkles } from "lucide-react";
import { asset } from "../lib/api.js";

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

export { Brand, Button, Field, Empty };
