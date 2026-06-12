import React, { useState, useEffect } from "react";

export default function BrowseProfiles({ api }) {
  const [profiles, setProfiles] = useState([]);
  const [mode, setMode] = useState("all");
  const [loading, setLoading] = useState(true);

  const fetchProfiles = async (m) => {
    setLoading(true);
    setMode(m);
    try {
      const endpoint = m === "nearby" ? "/profiles/nearby" : "/profiles";
      const res = await api.get(endpoint);
      setProfiles(res.profiles || []);
    } catch (err) {
      console.error("Failed to fetch profiles:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchProfiles("all"); }, []);

  return (
    <div>
      <div className="feed-header">
        <h2>Browse People</h2>
        <div className="feed-tabs">
          <button className={`feed-tab ${mode === "all" ? "active" : ""}`} onClick={() => fetchProfiles("all")}>
            👀 All
          </button>
          <button className={`feed-tab ${mode === "nearby" ? "active" : ""}`} onClick={() => fetchProfiles("nearby")}>
            📍 Nearby
          </button>
        </div>
      </div>

      {loading ? (
        <div className="loading">Finding people nearby...</div>
      ) : profiles.length === 0 ? (
        <div className="empty-state">
          <div className="icon">👀</div>
          <h3>No one to show yet</h3>
          <p>People will appear here based on your orientation preferences</p>
        </div>
      ) : (
        <div className="profile-grid">
          {profiles.map((p) => (
            <div key={p.id} className="profile-card">
              <div className="avatar-lg">
                {p.name?.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase() || "?"}
              </div>
              <div className="name">{p.name}, {p.age}</div>
              <div className="detail">
                {p.orientation === "straight" ? "💕 Straight" : p.orientation === "gay" ? "🌈 Gay" : p.orientation === "lesbian" ? "🌈 Lesbian" : "💜 Bisexual"}
              </div>
              <div className="detail">📍 {p.zip_code}</div>
              {p.bio && <div className="bio">&ldquo;{p.bio}&rdquo;</div>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}