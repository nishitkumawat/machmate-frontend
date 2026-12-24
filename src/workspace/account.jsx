import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { AlertTriangle, Check, ShieldCheck, Trash2 } from "lucide-react";
import { api, problem } from "../lib/api.js";
import { Button, Field } from "../components/ui.jsx";
import { FormSkeleton } from "../components/Skeletons.jsx";

function Profile({ user, refresh, setToast, signOut }) {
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
      <DeleteAccountPanel signOut={signOut} />
    </section>
  );
}

function DeleteAccountPanel({ signOut }) {
  const [password, setPassword] = useState("");
  const [otp, setOtp] = useState("");
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const sendCode = async () => {
    setBusy(true); setError(""); setMessage("");
    try {
      const { data } = await api.post("/auth/account-deletion/send-otp/", { password });
      setSent(true); setMessage(data.message || "A code was sent to your account phone number.");
    } catch (e) { setError(problem(e)); }
    finally { setBusy(false); }
  };
  const removeAccount = async () => {
    if (!window.confirm("Permanently delete your MachMate account and its associated projects, quotations, profile and billing records? This cannot be undone.")) return;
    setBusy(true); setError("");
    try {
      await api.post("/auth/account-deletion/", { password, otp });
      await signOut();
    } catch (e) { setError(problem(e)); setBusy(false); }
  };
  return <article className="delete-account-card">
    <div className="delete-account-heading"><span><AlertTriangle size={18}/></span><div><h3>Delete account</h3><p>Permanently remove your account and records connected to it.</p></div></div>
    <div className="delete-account-details"><ShieldCheck size={16}/><span>To confirm, enter your password and request a one-time code to your account phone. Any active recurring plan will be cancelled before deletion.</span></div>
    <Field label="Current password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" />
    {!sent ? <button className="button button-outline delete-send-code" type="button" disabled={busy || !password} onClick={sendCode}>{busy ? "Sending code…" : "Send deletion code"}</button> : <>
      <Field label="Phone verification code" inputMode="numeric" maxLength={6} value={otp} onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))} />
      <div className="delete-account-actions"><button className="button button-outline" type="button" disabled={busy} onClick={sendCode}>{busy ? "Sending…" : "Send a new code"}</button><button className="button delete-account-confirm" type="button" disabled={busy || !password || otp.length !== 6} onClick={removeAccount}><Trash2 size={15}/>{busy ? "Deleting…" : "Permanently delete account"}</button></div>
    </>}
    {message && <p className="delete-account-message">{message}</p>}
    {error && <div className="notice notice-error">{error}</div>}
  </article>;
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
function CompanyProfile({ setToast, onComplete }) {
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
    [loadingProfile, setLoadingProfile] = useState(true),
    [error, setError] = useState(""),
    [exists, setExists] = useState(false);
  useEffect(() => {
    api
      .get("/maker/company-details/")
      .then((r) => {
        setV((x) => ({ ...x, ...r.data }));
        setExists(true);
      })
      .catch(() => setExists(false))
      .finally(() => setLoadingProfile(false));
  }, []);
  const change = (e) => setV({ ...v, [e.target.name]: e.target.value });
  const toggleSpecialization = (item) =>
    setV((x) => ({
      ...x,
      specializations: x.specializations.includes(item)
        ? x.specializations.filter((i) => i !== item)
        : [...x.specializations, item],
    }));
  if (loadingProfile) return <FormSkeleton />;
  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    setToast("");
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
    } catch (e) {
      setError(problem(e));
      setBusy(false);
      return;
    }
    setExists(true);
    setToast("Company profile saved.");
    setBusy(false);
    try {
      onComplete?.();
    } catch {
      setError("Company profile saved. Open Find projects from the menu to continue.");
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

export { Profile, CompanyProfile };
