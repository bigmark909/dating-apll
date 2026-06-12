const API_BASE = 'http://localhost:3000/api';

function getToken() {
  return localStorage.getItem('token');
}

async function request(endpoint, options = {}) {
  const token = getToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  const res = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers,
  });

  if (res.status === 401) {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = '/login';
    return null;
  }

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || data.message || 'Request failed');
  }
  return data;
}

// Auth
export const login = (email, password) =>
  request('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });

export const signup = (userData) =>
  request('/auth/signup', {
    method: 'POST',
    body: JSON.stringify(userData),
  });

// Posts
export const getPosts = (mode = 'recent') =>
  request(`/posts?mode=${mode}`);

export const createPost = (content) =>
  request('/posts', {
    method: 'POST',
    body: JSON.stringify({ content }),
  });

export const likePost = (postId) =>
  request(`/posts/${postId}/like`, {
    method: 'POST',
  });

export const unlikePost = (postId) =>
  request(`/posts/${postId}/like`, {
    method: 'DELETE',
  });

// Profile
export const getProfile = (userId) =>
  request(`/profiles/${userId}`);

export const updateProfile = (userData) =>
  request('/profiles/me', {
    method: 'PUT',
    body: JSON.stringify(userData),
  });

export const getMyProfile = () =>
  request('/profiles/me');

// Messages
export const getConversations = () =>
  request('/messages/conversations');

export const getMessages = (userId) =>
  request(`/messages/${userId}`);

export const sendMessage = (userId, content) =>
  request(`/messages/${userId}`, {
    method: 'POST',
    body: JSON.stringify({ content }),
  });

// Premium
export const getVisits = () =>
  request('/messages/visits');

export const getWhoLikedMe = () =>
  request('/messages/likes/me');

// Nearby profiles
export const getNearbyProfiles = () =>
  request('/profiles/nearby');