import React, { useState, useEffect } from "react";

export default function MessagesPage({ api }) {
  const [conversations, setConversations] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMsg, setNewMsg] = useState("");
  const [loading, setLoading] = useState(true);

  const fetchConversations = async () => {
    try {
      const res = await api.get("/messages/conversations");
      setConversations(res.conversations || []);
    } catch (err) {
      console.error("Failed to fetch conversations:", err);
    } finally {
      setLoading(false);
    }
  };

  const fetchMessages = async (userId) => {
    try {
      const res = await api.get(`/messages/${userId}`);
      setMessages(res.messages || []);
      setSelectedUser(userId);
    } catch (err) {
      console.error("Failed to fetch messages:", err);
    }
  };

  useEffect(() => { fetchConversations(); }, []);

  const sendMessage = async () => {
    if (!newMsg.trim() || !selectedUser) return;
    try {
      const res = await api.post(`/messages/${selectedUser}`, { content: newMsg.trim() });
      if (res.message) {
        setMessages((m) => [...m, { ...res.message, sender_name: api.user?.name }]);
        setNewMsg("");
        fetchConversations();
      }
    } catch (err) {
      console.error("Failed to send message:", err);
    }
  };

  const chatPartner = conversations.find((c) => c.user_id === selectedUser);

  return (
    <div>
      <div className="feed-header">
        <h2>Messages</h2>
      </div>
      {loading ? (
        <div className="loading">Loading conversations...</div>
      ) : conversations.length === 0 && !selectedUser ? (
        <div className="empty-state">
          <div className="icon">💬</div>
          <h3>No conversations yet</h3>
          <p>Browse profiles and send a message to start chatting!</p>
        </div>
      ) : (
        <div style={{ display: "flex", gap: "20px" }}>
          <div style={{ width: selectedUser ? "300px" : "100%" }}>
            <div className="conversations-list">
              {conversations.map((c) => (
                <div
                  key={c.user_id}
                  className={`conversation-item ${selectedUser === c.user_id ? "active" : ""}`}
                  onClick={() => fetchMessages(c.user_id)}
                >
                  <div className="avatar">
                    {c.name?.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase() || "?"}
                  </div>
                  <div className="info">
                    <div className="name">{c.name}</div>
                    <div className="preview">{c.last_message?.slice(0, 40)}</div>
                  </div>
                  {c.unread_count > 0 && <div className="unread-badge">{c.unread_count}</div>}
                </div>
              ))}
            </div>
          </div>
          {selectedUser && (
            <div style={{ flex: 1 }}>
              <div className="chat-view">
                <div style={{ padding: "8px 0", fontWeight: 600, borderBottom: "1px solid var(--border)", marginBottom: "8px" }}>
                  💬 Chat with {chatPartner?.name || `User #${selectedUser}`}
                </div>
                <div className="chat-messages">
                  {messages.length === 0 ? (
                    <div className="empty-state" style={{ padding: "30px" }}>
                      <p>Send a message to start the conversation!</p>
                    </div>
                  ) : (
                    messages.map((m) => (
                      <div key={m.id} className={`message ${m.sender_id === api.user?.id ? "sent" : "received"}`}>
                        <div>
                          <div className="bubble">{m.content}</div>
                          <div className="time">{new Date(m.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
                <div className="chat-input">
                  <input
                    type="text"
                    placeholder="Type a message..."
                    value={newMsg}
                    onChange={(e) => setNewMsg(e.target.value)}
                    onKeyDown={(e) => { if (e.key === "Enter") sendMessage(); }}
                  />
                  <button className="btn btn-primary" onClick={sendMessage} style={{ borderRadius: "50%", width: "48px", height: "48px", padding: 0 }}>
                    ➤
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}