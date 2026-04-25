# ⚛️ Frontend — React Chat Application

## Why This Folder Exists
This is the **user interface** for the real-time chat app. Built with React and
socket.io-client, it connects to the Flask-SocketIO backend and renders a full-featured
chat UI with rooms, online users, typing indicators, emoji, and read receipts.

## Folder Structure
```
src/
├── components/
│   ├── LoginScreen.jsx     → Username entry screen
│   ├── RoomSidebar.jsx     → Left sidebar with room navigation
│   ├── ChatRoom.jsx        → Main chat area (orchestrates everything)
│   ├── MessageBubble.jsx   → Individual message with read receipts
│   ├── MessageInput.jsx    → Text input + emoji button + send
│   ├── TypingIndicator.jsx → Animated "X is typing…" component
│   ├── OnlineUsers.jsx     → Right sidebar showing online users
│   └── EmojiPicker.jsx     → Floating emoji grid picker
├── utils/
│   ├── socket.js           → Singleton Socket.IO client connection
│   └── useChat.js          → Custom hook: all real-time state & events
├── App.jsx                 → Root component, routes login ↔ chat
└── index.js                → React entry point
```

## Component Explanations

### `socket.js`
Creates one shared socket connection. All components share this single instance.
`autoConnect: false` means the socket only connects after login.

### `useChat.js`
Custom hook that manages ALL real-time state. Returns:
- `messages` — array of all messages in the current room
- `onlineUsers` — who's currently in the room
- `typingUsers` — who's typing right now
- `sendMessage(content)` — emits message to server
- `sendTyping()` — debounced typing indicator
- `markRead(messageId)` — marks a message as read

### `MessageBubble.jsx`
- Own messages → right aligned, indigo bubble
- Others' messages → left aligned, dark bubble with avatar
- Uses IntersectionObserver to auto-mark messages as read on scroll
- Read receipts: ✓ = sent, ✓✓ = seen (green)

### `EmojiPicker.jsx`
Pure React emoji picker with no external dependencies. ~200 emojis in 6 categories.
Click-outside detection closes it automatically.

## Setup & Run
```bash
# 1. Install dependencies
npm install

# 2. Create environment file
cp .env.example .env

# 3. Start development server
npm start
# Opens at http://localhost:9001
```

## Environment Variables
```env
REACT_APP_SOCKET_URL=http://localhost:9000
REACT_APP_API_URL=http://localhost:9000
```

## Build for Production
```bash
npm run build
# Outputs to /build directory
# Serve with: npx serve -s build
```

## Key Decisions
- **No Redux**: React state + custom hooks is sufficient for this scale
- **No emoji library**: Native Unicode emojis save ~500KB bundle size
- **key={room} on ChatRoom**: Forces component remount on room switch, cleanly reconnecting the socket
- **CSS-in-JS (inline styles)**: No build setup needed for CSS; consistent with Bootstrap approach
