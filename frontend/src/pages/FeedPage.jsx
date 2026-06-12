import React, { useState, useEffect } from "react";
import { useAuth } from "../contexts/AuthContext";

export default function FeedPage({ api }) {
  const [posts, setPosts] = useState([]);
  const [mode, setMode] = useState("recent");
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(true);
  const [posting, setPosting] = useState(false);

  const fetchPosts = async (m) => {
    setLoading(true);
    try {
      const res = await api.get(`/posts?mode=${m}`);
      setPosts(res.posts || []);
      setMode(m);
    } catch (err) {
      console.error("Failed to fetch posts:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchPosts(mode); }, []);

  const createPost = async () => {
    if (!content.trim()) return;
    setPosting(true);
    try {
      const res = await api.post("/posts", { content: content.trim() });
      if (res.post) {
        setPosts((p) => [{ ...res.post, name: api.user?.name, age: api.user?.age, gender: api.user?.gender, orientation: api.user?.orientation, zip_code: api.user?.zip_code, like_count: 0, is_liked: 0 }, ...p]);
        setContent("");
      }
    } catch (err) {
      console.error("Failed to create post:", err);
    } finally {
      setPosting(false);
    }
  };

  const toggleLike = async (postId, isLiked) => {
    try {
      if (isLiked) {
        await api.del(`/posts/${postId}/like`);
      } else {
        await api.post(`/posts/${postId}/like`, {});
      }
      setPosts((p) =>
        p.map((post) =>
          post.id === postId
            ? { ...post, is_liked: isLiked ? 0 : 1, like_count: isLiked ? post.like_count - 1 : post.like_count + 1 }
            : post
        )
      );
    } catch (err) {
      console.error("Failed to toggle like:", err);
    }
  };

  return (
    <div>
      <div className="feed-header">
        <h2>Feed</h2>
        <div className="feed-tabs">
          <button className={`feed-tab ${mode === "recent" ? "active" : ""}`} onClick={() => fetchPosts("recent")}>
            🔥 Recent
          </button>
          <button className={`feed-tab ${mode === "nearby" ? "active" : ""}`} onClick={() => fetchPosts("nearby")}>
            📍 Nearby
          </button>
        </div>
      </div>

      <div className="post-composer">
        <textarea
          placeholder="What's on your mind? Share something with people nearby..."
          value={content}
          onChange={(e) => setContent(e.target.value)}
          maxLength="1000"
        />
        <div className="composer-actions">
          <button className="btn btn-primary btn-sm" onClick={createPost} disabled={posting || !content.trim()}>
            {posting ? "Posting..." : "Post"}
          </button>
        </div>
      </div>

      {loading ? (
        <div className="loading">Loading posts...</div>
      ) : posts.length === 0 ? (
        <div className="empty-state">
          <div className="icon">📭</div>
          <h3>No posts yet</h3>
          <p>Be the first to post in your area!</p>
        </div>
      ) : (
        posts.map((post) => (
          <div key={post.id} className="post-card">
            <div className="post-header">
              <div className="post-avatar">
                {post.name?.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase() || "?"}
              </div>
              <div>
                <div className="post-author">{post.name}, {post.age}</div>
                <div className="post-meta">
                  <span>{post.orientation === "straight" ? "💕" : post.orientation === "gay" ? "🌈" : post.orientation === "lesbian" ? "🌈" : "💜"}</span>
                  <span>📍 {post.zip_code}</span>
                  <span>{new Date(post.created_at).toLocaleDateString()}</span>
                </div>
              </div>
            </div>
            <div className="post-content">{post.content}</div>
            <div className="post-actions">
              <button className={`post-action ${post.is_liked ? "liked" : ""}`} onClick={() => toggleLike(post.id, post.is_liked)}>
                {post.is_liked ? "❤️" : "🤍"} {post.like_count || 0}
              </button>
            </div>
          </div>
        ))
      )}
    </div>
  );
}