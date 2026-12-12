# SyncChat

A full-stack real-time direct messaging application built with **React 19, Vite, Tailwind CSS v4, Zustand, Node.js, Express 5, Socket.io 4, and MongoDB**.

---

## Features

- **Authentication & Verification**
  - **Email OTP Signup:** 2-step registration with unique `@username`, bcrypt password hashing, and 6-digit email OTP verification (with 10-minute MongoDB TTL expiry, 5-attempt limit, and 30-second resend cooldown).
  - **Flexible Sign-In:** Login with password, passwordless **Login with Email OTP**, or **Google OAuth 2.0** (with CSRF `state` validation and one-time code exchange).
  - **Dev Mode Fallback:** When SMTP credentials are not configured locally, OTPs are logged to the backend console and surfaced in a dev-mode UI banner.
- **Real-Time Messaging & Presence**
  - **WebSocket Transport Auth:** Socket.io handshake middleware verifies JWTs before upgrading connections.
  - **Deterministic Room Routing:** Direct chats use sorted `userA_userB` room IDs with room membership checks and compound `{ roomId: 1, createdAt: -1 }` MongoDB indexing.
  - **Live Online/Offline Status:** Multi-tab presence tracking via `userSocketMap` broadcasts `get_online_users` in real time.
  - **Typing Indicators & Auto-Scroll:** Debounced ephemeral `typing` / `stop_typing` room broadcasts, conversation loader, and smooth auto-scroll.
- **Friends & User Profile**
  - **User Search & Friend Requests:** Search registered users by `@username`, name, or email—with a **Signed in (online) only** filter—and add friends with instant `friend_added` Socket.io updates.
  - **Profile Management:** Click your navbar avatar to view/update your name, `@username`, email, and avatar (including a DiceBear avatar generator).
- **Balanced Light & Dark Theme**
  - Neutral dark-gray (`zinc`) palette with a persistent Light / Dark mode switch synced to `localStorage` and system preference.

---

## Tech Stack

| Layer | Technologies |
| --- | --- |
| **Frontend** | React 19, Vite, Tailwind CSS v4, Zustand, Axios, Socket.io Client, React Router, Lucide Icons |
| **Backend** | Node.js, Express 5, Socket.io 4, Mongoose 9, JWT, bcryptjs, Nodemailer, `google-auth-library` |
| **Database** | MongoDB Atlas |
| **Deployment** | Vercel (`frontend/`) + Render (`backend/`) |

---

## Project Structure

```text
ChatApp/
├── backend/
│   ├── config/db.js                  # MongoDB connection
│   ├── controllers/
│   │   ├── auth.controller.js        # Login, profile, friend search & add
│   │   ├── otp.controller.js         # Signup & login Email OTP flows
│   │   ├── oauth.controller.js       # Google OAuth 2.0 & code exchange
│   │   └── message.controller.js     # Message history & REST fallback
│   ├── middlewares/
│   │   ├── auth.middleware.js        # Express Bearer JWT guard
│   │   └── socket.middleware.js      # Socket.io handshake JWT guard
│   ├── models/
│   │   ├── User.model.js             # User schema (username, friends, OAuth)
│   │   ├── Message.model.js          # Message schema + compound index
│   │   └── Otp.model.js              # Hashed OTP + TTL expiry schema
│   ├── routes/
│   │   ├── auth.route.js             # /api/auth/* routes
│   │   └── message.route.js          # /api/messages/* routes
│   ├── socket/socket.js              # Socket.io presence, rooms, messaging
│   ├── utils/
│   │   ├── authPayload.js            # Auth response builder
│   │   ├── generateToken.js          # JWT signer
│   │   └── sendEmail.js              # Nodemailer SMTP + dev fallback
│   ├── .env.example
│   └── server.js                     # Express + Socket.io entry point
└── frontend/
    ├── src/
    │   ├── components/               # Navbar, Sidebar, FriendSearch, ChatContainer, UserProfile, ThemeToggle, etc.
    │   ├── lib/axios.js              # Axios client with Bearer token interceptor
    │   ├── pages/                    # LoginPage, RegisterPage, OAuthCallbackPage, ChatPage
    │   └── store/                    # useAuthStore, useChatStore, useThemeStore
    ├── .env.example
    ├── vercel.json                   # SPA rewrite rule for Vercel
    └── vite.config.js
```

---

## Local Setup

### 1. Clone the repository
```bash
git clone https://github.com/SILLY-CODEER5/SyncChat.git
cd SyncChat
```

### 2. Backend setup
```bash
cd backend
npm install
cp .env.example .env
```
Fill in `backend/.env`:
```env
PORT=5000
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/syncchat?retryWrites=true&w=majority
JWT_SECRET=your_super_secret_jwt_key_at_least_32_characters_long
CLIENT_URL=http://localhost:5173

# Optional: Nodemailer SMTP (falls back to server console if omitted)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_16_char_app_password
SMTP_FROM="SyncChat <your_email@gmail.com>"

# Optional: Google OAuth 2.0
GOOGLE_CLIENT_ID=your_google_client_id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=your_google_client_secret
GOOGLE_CALLBACK_URL=http://localhost:5000/api/auth/google/callback
```
Start the backend dev server:
```bash
npm run dev
```

### 3. Frontend setup
```bash
cd ../frontend
npm install
cp .env.example .env
```
Ensure `frontend/.env` points to your backend:
```env
VITE_BACKEND_URL=http://localhost:5000
```
Start the frontend dev server:
```bash
npm run dev
```
Open `http://localhost:5173` in your browser.

---

## API Overview

### Auth, OTP, OAuth & Friends (`/api/auth`)
| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `POST` | `/register` | Public | Validate signup details & send verification OTP |
| `POST` | `/verify-signup-otp` | Public | Verify 6-digit signup OTP & create user + JWT |
| `POST` | `/resend-signup-otp` | Public | Resend signup OTP (30s cooldown) |
| `POST` | `/login` | Public | Sign in with email & password |
| `POST` | `/login-otp/send` | Public | Send passwordless login OTP |
| `POST` | `/login-otp/verify` | Public | Verify login OTP & return JWT |
| `GET` | `/google` | Public | Redirect to Google OAuth consent screen |
| `GET` | `/google/callback` | Public | Handle Google callback & issue one-time code |
| `POST` | `/oauth/exchange` | Public | Exchange one-time OAuth code for JWT |
| `GET` | `/profile` | Bearer | Get current user profile |
| `PUT` | `/profile` | Bearer | Update name, username, email, or avatar |
| `GET` | `/users` | Bearer | List added friends |
| `GET` | `/users/search` | Bearer | Search users (`?q=...&onlineOnly=true\|false`) |
| `POST` | `/friends/:id` | Bearer | Add friend & notify via Socket.io |

### Messages (`/api/messages`) & Socket Events
- **REST:** `GET /api/messages/:id` (conversation history), `POST /api/messages/send/:id`
- **Socket.io Events:**
  - Client → Server: `join_room`, `leave_room`, `send_message`, `typing`, `stop_typing`
  - Server → Client: `get_online_users`, `receive_message`, `user_typing`, `user_stop_typing`, `friend_added`

---

## Deployment

### Backend on Render (Web Service)
- **Root Directory:** `backend`
- **Build Command:** `npm install`
- **Start Command:** `npm start`
- **Environment Variables:** `NODE_ENV=production`, `MONGODB_URI`, `JWT_SECRET`, `CLIENT_URL` (`https://<your-app>.vercel.app`), plus `SMTP_*` and `GOOGLE_*` variables. *(Do not hardcode `PORT`; Render injects it automatically.)*

### Frontend on Vercel
- **Root Directory:** `frontend`
- **Framework Preset:** `Vite` ([`frontend/vercel.json`](frontend/vercel.json) handles SPA route rewrites)
- **Environment Variable:** `VITE_BACKEND_URL=https://<your-render-service>.onrender.com`

---

## License

ISC
