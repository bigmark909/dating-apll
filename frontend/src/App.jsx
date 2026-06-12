import React, { useState } from "react";
import { useAuth } from "./contexts/AuthContext";
import LoginPage from "./pages/LoginPage";
import SignupPage from "./pages/SignupPage";
import Sidebar from "./components/Sidebar";
import FeedPage from "./pages/FeedPage";
import BrowseProfiles from "./pages/BrowseProfiles";
import MessagesPage from "./pages/MessagesPage";
import ProfilePage from "./pages/ProfilePage";

export default function App() {
  const { user, loading, token, API_BASE } = useAuth();
  const [activePage, setActivePage] = useState("feed");
  const [authPage, setAuthPage] = useState("login");

  // API helper
  const api = {
    user,
    get: async (path) => {
      const res = await fetch(`${API_BASE}${path}`, { headers: { Authorization: `Bearer ${token}` } });
      if (!res.ok) throw new Error("Request failed");
      return res.json();
    },
    post: async (path, body) => {
      const res = await fetch(`${API_BASE}${path}`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(body),
      });
      if (!res.ok) throw new Error("Request failed");
      return res.json();
    },
    del: async (path) => {
      const res = await fetch(`${API_BASE}${path}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error("Request failed");
      return res.json();
    },
  };

  if (loading) {
    return <div className="auth-page" style={{ fontSize: "18px" }}>Loading...</div>;
  }

  if (!user) {
    return authPage === "login"
      ? <LoginPage onSwitch={() => setAuthPage("signup")} />
      : <SignupPage onSwitch={() => setAuthPage("login")} />;
  }

  const pages = {
    feed: <FeedPage api={api} />,
    profiles: <BrowseProfiles api={api} />,
    messages: <MessagesPage api={api} />,
    profile: <ProfilePage api={api} />,
  };

  return (
    <div className="app-layout">
      <Sidebar activePage={activePage} setActivePage={setActivePage} />
      <main className="main-content">
        {pages[activePage] || pages.feed}
      </main>
    </div>
  );
}