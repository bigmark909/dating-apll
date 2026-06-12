# Radius - Hyper-Local Dating Platform

A hyper-local dating platform where users see posts from people within a ~5 mile radius, filtered by their sexual orientation preference.

## Tech Stack

- **Backend**: Node.js + Express + SQLite (better-sqlite3)
- **Frontend**: Vite + React
- **Auth**: JWT (jsonwebtoken + bcryptjs)

## Getting Started

### Prerequisites
- Node.js >= 18

### Install Dependencies

```bash
# Root (for concurrent dev scripts)
npm install

# Backend
cd backend && npm install

# Frontend
cd frontend && npm install
```

### Run in Development

From the root directory:

```bash
npm run dev
```

This starts both the backend (port 3000) and frontend dev server (port 5173).

### Run Backend Only

```bash
cd backend && npm run dev
```

### Run Frontend Only

```bash
cd frontend && npm run dev
```

### Build for Production

```bash
npm run build
```

The built frontend will be served by the backend on port 3000.

## API Endpoints

### Auth
- `POST /api/auth/signup` - Create account
- `POST /api/auth/login` - Log in
- `GET /api/auth/me` - Get current user

### Profiles
- `GET /api/profiles` - List visible profiles (orientation-filtered)
- `GET /api/profiles/nearby` - List nearby profiles (ZIP-based)
- `GET /api/profiles/:id` - Get specific profile
- `PUT /api/profiles/me` - Update own profile

### Posts
- `GET /api/posts` - Get feed (recent or nearby)
- `POST /api/posts` - Create a post
- `POST /api/posts/:id/like` - Like a post
- `DELETE /api/posts/:id/like` - Unlike a post

### Messages
- `GET /api/messages/conversations` - List conversations
- `GET /api/messages/:userId` - Get messages with a user
- `POST /api/messages/:userId` - Send a message

## Project Structure

```
radius/
├── backend/
│   ├── db/
│   │   ├── schema.sql        # Database schema
│   │   └── seed.sql           # Seed data (ZIP codes)
│   ├── src/
│   │   ├── index.js           # Express server entry
│   │   ├── db.js              # Database initialization
│   │   ├── middleware/
│   │   │   └── auth.js        # JWT auth middleware
│   │   └── routes/
│   │       ├── auth.js        # Auth routes
│   │       ├── profiles.js    # Profile routes
│   │       ├── posts.js       # Post routes
│   │       └── messages.js    # Message routes
│   └── package.json
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   ├── contexts/
│   │   │   └── AuthContext.jsx
│   │   ├── components/
│   │   └── pages/
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
├── package.json               # Root workspace scripts
└── README.md
```
