import React from "react";
import { useAuth } from "../contexts/AuthContext";

export default function Sidebar({ activePage, setActivePage }) {
  const { user, logout } = useAuth();

  const initials = user?.name?.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase() || "?";
  const navItems = [
    { key: "feed", icon: "📱", label: "Feed" },
    { key: "profiles", icon: "👥", label: "Browse" },
    { key: "messages", icon: "💬", label: "Messages" },
    { key: "profile", icon: "👤", label: "My Profile" },
  ];

  return (
    <div className="sidebar">
      <div className="sidebar-brand">💞 Radius</div>
      <nav>
        {navItems.map((item) => (
          <a
            key={item.key}
            href="#"
            className={activePage === item.key ? "active" : ""}
            onClick={(e) => { e.preventDefault(); setActivePage(item.key); }}
          >
            <span className="icon">{item.icon}</span> {item.label}
          </a>
        ))}
      </nav>
      <div className="sidebar-footer">
        <div className="avatar">{initials}</div>
        <div className="user-info">
          <div className="name">{user?.name}</div>
          <div className="loc">📍 {user?.zip_code}</div>
        </div>
        <button className="btn btn-sm btn-secondary" onClick={logout}>Logout</button>
      </div>
    </div>
  );
}