# ⚡ LiveChat — Real-Time Chat Application

> A full-stack real-time chat application with rooms, emoji, typing indicators, online presence, and read receipts.

## 🏗️ Project Structure

```
realtime-chat-app/
├── backend/                    ← Flask-SocketIO Python server
│   ├── app.py                  ← Main server with all Socket.IO events
│   ├── requirements.txt        ← Python dependencies
│   └── README.md               ← Backend documentation
│
├── frontend/                   ← React chat UI
│   ├── src/
│   │   ├── components/         ← All UI components (each self-documented)
│   │   │   ├── LoginScreen.jsx
│   │   │   ├── RoomSidebar.jsx
│   │   │   ├── ChatRoom.jsx
│   │   │   ├── MessageBubble.jsx
│   │   │   ├── MessageInput.jsx
│   │   │   ├── TypingIndicator.jsx
│   │   │   ├── OnlineUsers.jsx
│   │   │   └── EmojiPicker.jsx
│   │   ├── utils/
│   │   │   ├── socket.js       ← Socket.IO client singleton
│   │   │   └── useChat.js      ← Real-time state hook
│   │   ├── App.jsx
│   │   └── index.js
│   ├── public/index.html
│   ├── package.json
│   └── README.md               ← Frontend documentation
│
└── README.md                   ← This file
```

## ✨ Features
| Feature | How It Works |
|---------|-------------|
| **Real-time messaging** | Socket.IO WebSocket events, sub-100ms latency |
| **Multiple rooms** | Server-side Socket.IO rooms (general, tech, random) |
| **Online users sidebar** | `user_joined`/`user_left` events update presence list |
| **Typing indicator** | Debounced `typing`/`stop_typing` events + 3-dot animation |
| **Emoji picker** | Native Unicode emojis, zero dependencies, 6 categories |
| **Read receipts** | IntersectionObserver triggers `mark_read`; ✓✓ turns green |
| **Chat history** | Last 50 messages sent to user on room join |
| **System messages** | Join/leave events rendered as centered pills |
| **Auto-scroll** | Smooth scroll to latest message on new arrivals |

## 🚀 Quick Start

### 1. Start the Backend
```bash
cd backend
python -m venv venv && source venv/bin/activate
pip install -r requirements.txt
python app.py
# ✅ Running at http://localhost:9000
```

### 2. Start the Frontend
```bash
cd frontend
npm install
npm start
# ✅ Opens at http://localhost:9001
```

### 3. Open Multiple Browser Tabs
- Navigate to `http://localhost:9001`
- Enter different usernames in each tab
- Chat between them in real time!

## 🔧 Tech Stack
| Layer | Technology | Why |
|-------|-----------|-----|
| Backend | Python / Flask | Lightweight, easy WebSocket integration |
| Real-time | Flask-SocketIO + eventlet | Socket.IO protocol, auto-fallback to polling |
| Frontend | React 18 | Component model perfect for real-time UI updates |
| Socket client | socket.io-client | Matches the server's Socket.IO protocol exactly |
| Styling | Inline CSS / CSS-in-JS | Zero build setup, consistent dark theme |

## 📡 Architecture
```
Browser (React)                Flask Server
     │                              │
     │── WebSocket (Socket.IO) ────▶│
     │◀─ broadcast to room ─────────│
     │                              │
     │── REST GET /api/rooms ───────▶│
     │◀─ JSON response ─────────────│
```

## 🛠️ Extending This Project
- **Authentication**: Add JWT tokens to the `join` event
- **Persistence**: Replace in-memory dicts with PostgreSQL + SQLAlchemy
- **Scale**: Replace `online_users` dict with Redis for multi-server setups
- **File sharing**: Add Base64 image upload support in `send_message`
- **Private DMs**: Create per-user rooms named `dm:{user1}:{user2}`

## 📋 Week-by-Week Learning Plan (3 Weeks)

### Week 1: Foundations
- Day 1-2: Run the app, understand Flask-SocketIO event flow
- Day 3-4: Add a new room, customize the color theme
- Day 5-7: Add persistent storage with SQLite

### Week 2: New Features
- Day 1-3: Add message reactions (👍 ❤️ etc.)
- Day 4-5: Add user authentication with Flask-Login
- Day 6-7: Add image sharing support

### Week 3: Production Ready
- Day 1-2: Add Redis for scalable presence tracking
- Day 3-4: Deploy backend to Railway/Render
- Day 5-6: Deploy frontend to Vercel/Netlify
- Day 7: Performance optimization and load testing
