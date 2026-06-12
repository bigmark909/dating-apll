import React, { useState } from "react";
import { useAuth } from "../contexts/AuthContext";

export default function SignupPage({ onSwitch }) {
  const { signup } = useAuth();
  const [form, setForm] = useState({ email: "", password: "", name: "", age: "", gender: "male", orientation: "straight", zip_code: "10001", bio: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const update = (key, val) => setForm((f) => ({ ...f, [key]: val }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await signup({ ...form, age: parseInt(form.age) });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <h1>💞 Radius</h1>
        <p className="subtitle">Create your account</p>
        {error && <div className="error-msg">{error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Email</label>
            <input type="email" value={form.email} onChange={(e) => update("email", e.target.value)} placeholder="you@example.com" required />
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Name</label>
              <input type="text" value={form.name} onChange={(e) => update("name", e.target.value)} placeholder="Your name" required />
            </div>
            <div className="form-group">
              <label>Age</label>
              <input type="number" min="18" max="120" value={form.age} onChange={(e) => update("age", e.target.value)} placeholder="18" required />
            </div>
          </div>
          <div className="form-group">
            <label>Password</label>
            <input type="password" value={form.password} onChange={(e) => update("password", e.target.value)} placeholder="At least 6 characters" minLength="6" required />
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Gender</label>
              <select value={form.gender} onChange={(e) => update("gender", e.target.value)}>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="non-binary">Non-binary</option>
              </select>
            </div>
            <div className="form-group">
              <label>Orientation</label>
              <select value={form.orientation} onChange={(e) => update("orientation", e.target.value)}>
                <option value="straight">Straight</option>
                <option value="gay">Gay</option>
                <option value="lesbian">Lesbian</option>
                <option value="bisexual">Bisexual</option>
              </select>
            </div>
          </div>
          <div className="form-group">
            <label>ZIP Code</label>
            <select value={form.zip_code} onChange={(e) => update("zip_code", e.target.value)}>
              <option value="10001">10001 - New York, NY</option>
              <option value="10002">10002 - New York, NY</option>
              <option value="10003">10003 - New York, NY</option>
              <option value="10011">10011 - New York, NY</option>
              <option value="90001">90001 - Los Angeles, CA</option>
              <option value="90210">90210 - Beverly Hills, CA</option>
              <option value="60601">60601 - Chicago, IL</option>
              <option value="60602">60602 - Chicago, IL</option>
              <option value="94102">94102 - San Francisco, CA</option>
              <option value="94103">94103 - San Francisco, CA</option>
              <option value="77001">77001 - Houston, TX</option>
              <option value="77002">77002 - Houston, TX</option>
              <option value="98101">98101 - Seattle, WA</option>
              <option value="02101">02101 - Boston, MA</option>
              <option value="20001">20001 - Washington, DC</option>
              <option value="33101">33101 - Miami, FL</option>
              <option value="75201">75201 - Dallas, TX</option>
            </select>
          </div>
          <div className="form-group">
            <label>Bio (optional)</label>
            <textarea value={form.bio} onChange={(e) => update("bio", e.target.value)} placeholder="Tell people about yourself..." rows="3" maxLength="500" />
          </div>
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? "Creating account..." : "Sign Up"}
          </button>
        </form>
        <div className="auth-link">
          Already have an account?{" "}
          <a href="#" onClick={(e) => { e.preventDefault(); onSwitch(); }}>
            Log in
          </a>
        </div>
      </div>
    </div>
  );
}
