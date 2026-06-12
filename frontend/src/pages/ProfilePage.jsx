import React, { useState, useEffect } from "react";
import { useAuth } from "../contexts/AuthContext";

export default function ProfilePage({ api }) {
  const { user, updateProfile } = useAuth();
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (user) {
      setForm({ name: user.name, age: user.age, gender: user.gender, orientation: user.orientation, zip_code: user.zip_code, bio: user.bio || "" });
    }
  }, [user]);

  const update = (key, val) => setForm((f) => ({ ...f, [key]: val }));

  const saveProfile = async () => {
    setSaving(true);
    try {
      await updateProfile({ ...form, age: parseInt(form.age) });
      setEditing(false);
    } catch (err) {
      console.error("Failed to update profile:", err);
    } finally {
      setSaving(false);
    }
  };

  const initials = user?.name?.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase() || "?";

  return (
    <div>
      <div className="feed-header">
        <h2>My Profile</h2>
        {!editing && <button className="btn btn-secondary btn-sm" onClick={() => setEditing(true)}>✏️ Edit</button>}
      </div>
      {user && (
        <div className="post-card">
          <div style={{ textAlign: "center", marginBottom: "20px" }}>
            <div className="avatar-lg" style={{ width: "96px", height: "96px", fontSize: "36px", margin: "0 auto" }}>{initials}</div>
          </div>
          {editing ? (
            <div>
              <div className="form-row">
                <div className="form-group">
                  <label>Name</label>
                  <input type="text" value={form.name} onChange={(e) => update("name", e.target.value)} />
                </div>
                <div className="form-group">
                  <label>Age</label>
                  <input type="number" min="18" value={form.age} onChange={(e) => update("age", e.target.value)} />
                </div>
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
                  <option value="90210">90210 - Beverly Hills, CA</option>
                  <option value="60601">60601 - Chicago, IL</option>
                  <option value="94102">94102 - San Francisco, CA</option>
                  <option value="77001">77001 - Houston, TX</option>
                  <option value="98101">98101 - Seattle, WA</option>
                </select>
              </div>
              <div className="form-group">
                <label>Bio</label>
                <textarea value={form.bio} onChange={(e) => update("bio", e.target.value)} rows="3" maxLength="500" />
              </div>
              <div style={{ display: "flex", gap: "8px", justifyContent: "flex-end" }}>
                <button className="btn btn-secondary btn-sm" onClick={() => setEditing(false)}>Cancel</button>
                <button className="btn btn-primary btn-sm" onClick={saveProfile} disabled={saving}>
                  {saving ? "Saving..." : "Save"}
                </button>
              </div>
            </div>
          ) : (
            <div>
              <h3 style={{ fontSize: "22px", marginBottom: "4px" }}>{user.name}, {user.age}</h3>
              <p style={{ color: "var(--text-secondary)", marginBottom: "4px" }}>
                {user.orientation === "straight" ? "💕 Straight" : user.orientation === "gay" ? "🌈 Gay" : user.orientation === "lesbian" ? "🌈 Lesbian" : "💜 Bisexual"}
                {" • "}
                {user.gender === "male" ? "♂️ Male" : user.gender === "female" ? "♀️ Female" : "⚧️ Non-binary"}
              </p>
              <p style={{ color: "var(--text-secondary)", marginBottom: "12px" }}>📍 {user.zip_code}</p>
              {user.bio && <p style={{ fontSize: "15px", lineHeight: "1.6" }}>&ldquo;{user.bio}&rdquo;</p>}
              {!user.bio && <p style={{ color: "var(--text-secondary)", fontStyle: "italic" }}>No bio yet</p>}
              {user.is_premium ? (
                <p style={{ marginTop: "16px", color: "var(--secondary)", fontWeight: 600 }}>⭐ Premium Member</p>
              ) : (
                <p style={{ marginTop: "16px", color: "var(--text-secondary)", fontSize: "13px" }}>
                  ⭐ Upgrade to Premium to see who visited you and get extended radius!
                </p>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}