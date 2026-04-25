# 🔧 Backend — Flask-SocketIO Server

## Why This Folder Exists
This folder contains the **real-time WebSocket server** that powers all live features:
live messages, typing indicators, presence (online users), and read receipts.

Flask is used because it's lightweight and pairs perfectly with Flask-SocketIO.
Socket.IO adds a WebSocket transport layer with automatic fallback to HTTP long-polling
for environments that block WebSocket connections.

## Files
| File | Purpose |
|------|---------|
| `app.py` | Main server — all Socket.IO events and REST routes |
| `requirements.txt` | Python dependencies |
| `.env.example` | Environment variable template |

## How It Works
```
Client                    Server
  │── connect ──────────▶ register socket
  │── join(room) ───────▶ add to SocketIO room, send history
  │── send_message ─────▶ store + broadcast to room
  │── typing ───────────▶ broadcast typing indicator
  │◀─ receive_message ── broadcast from another user
  │◀─ user_typing ────── someone else is typing
  │◀─ read_receipt ───── message was seen
```

## Setup & Run
```bash
# 1. Create virtual environment
python -m venv venv
source venv/bin/activate   # Windows: venv\Scripts\activate

# 2. Install dependencies
pip install -r requirements.txt

# 3. Run the server
python app.py
# Server starts at http://localhost:9000
```

## REST API
| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/rooms` | GET | List all rooms with online counts |
| `/api/rooms/:id/history` | GET | Last 50 messages in a room |

## Socket.IO Events
| Event (Client → Server) | Payload | Description |
|------------------------|---------|-------------|
| `join` | `{username, room, avatar_color}` | Join a room |
| `send_message` | `{content, room, type}` | Send a message |
| `typing` | `{room}` | Start typing indicator |
| `stop_typing` | `{room}` | Stop typing indicator |
| `mark_read` | `{message_id, room}` | Mark message as read |

| Event (Server → Client) | Payload | Description |
|------------------------|---------|-------------|
| `receive_message` | Full message object | New message in room |
| `user_joined` | `{username, users[]}` | Someone joined |
| `user_left` | `{username, users[]}` | Someone left |
| `user_typing` | `{username}` | User started typing |
| `user_stop_typing` | `{username}` | User stopped typing |
| `read_receipt` | `{message_id, read_by[]}` | Read receipt update |
| `room_history` | `{messages[]}` | History on join |

## Production Notes
- Replace in-memory `online_users` dict with **Redis** for multi-instance support
- Use `gunicorn -w 1 -k eventlet app:app` (must use 1 worker with eventlet)
- Add JWT authentication to the `join` event handler
