import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Check } from "lucide-react";
import { api, problem } from "../lib/api.js";
import { Button, Field } from "../components/ui.jsx";
import { FormSkeleton } from "../components/Skeletons.jsx";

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
      onComplete?.();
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

export { Profile, CompanyProfile };
