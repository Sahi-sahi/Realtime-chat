/**
 * App.jsx — Root Application Component
 * ======================================
 * WHY THIS FILE EXISTS:
 *   The entry point and state container for the application.
 *   Manages top-level state: username (logged in?), current room.
 *   Routes between LoginScreen and the chat layout.
 *
 * HOW IT WORKS:
 *   - If no username: show LoginScreen.
 *   - If username set: show main layout (RoomSidebar + ChatRoom).
 *   - Room changes are handled here; new room triggers useChat cleanup/rejoin.
 *
 * WHEN TO USE:
 *   This is the root component rendered by index.js.
 *   It doesn't render HTML directly — it orchestrates the other components.
 */

import React, { useState } from 'react';
import LoginScreen from './components/LoginScreen';
import RoomSidebar from './components/RoomSidebar';
import ChatRoom from './components/ChatRoom';

export default function App() {
  const [username, setUsername] = useState('');
  const [room, setRoom] = useState('general');

  if (!username) {
    return <LoginScreen onLogin={setUsername} />;
  }

  return (
    <div style={{
      height: '100vh',
      display: 'flex',
      background: '#12121f',
      fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
      color: '#e0e0f8',
      overflow: 'hidden',
    }}>
      <RoomSidebar
        currentRoom={room}
        onRoomChange={setRoom}
        username={username}
        onLogout={() => setUsername('')}
      />
      <ChatRoom
        key={room} // Re-mount on room change to reset useChat
        username={username}
        room={room}
      />
    </div>
  );
}
