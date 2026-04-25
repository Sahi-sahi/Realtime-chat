import React, { useEffect, useRef } from 'react';
import MessageBubble from './MessageBubble';
import MessageInput from './MessageInput';
import TypingIndicator from './TypingIndicator';
import OnlineUsers from './OnlineUsers';
import { useChat } from '../utils/useChat';

const ROOMS = {
  general: { name: 'General', icon: '💬', desc: 'Welcome to the main chat' },
  tech:    { name: 'Tech',    icon: '💻', desc: 'Tech talk and code sharing' },
  random:  { name: 'Random',  icon: '🎲', desc: 'Off-topic conversations' },
};

export default function ChatRoom({ username, room }) {
  const { messages, onlineUsers, typingUsers, connected, sendMessage, sendTyping, markRead } = useChat(username, room);
  const bottomRef = useRef(null);
  const meta = ROOMS[room] || { name: room, icon: '💬', desc: '' };

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0, overflow: 'hidden' }}>
      {/* Header */}
      <div style={{
        padding: '14px 20px', borderBottom: '1px solid #2d2d4a', background: '#12121f',
        display: 'flex', alignItems: 'center', gap: '12px', flexShrink: 0,
      }}>
        <span style={{ fontSize: '22px' }}>{meta.icon}</span>
        <div>
          <div style={{ fontWeight: '700', color: '#e0e0f8', fontSize: '16px' }}>#{meta.name}</div>
          <div style={{ fontSize: '12px', color: '#6b6b9a' }}>{meta.desc} · {onlineUsers.length} online</div>
        </div>
        <div style={{ marginLeft: 'auto' }}>
          <span style={{
            fontSize: '12px', padding: '3px 10px', borderRadius: '20px', fontWeight: '600',
            background: connected ? 'rgba(34,197,94,0.15)' : 'rgba(239,68,68,0.15)',
            color: connected ? '#22c55e' : '#ef4444',
          }}>
            {connected ? '● Live' : '○ Connecting…'}
          </span>
        </div>
      </div>

      {/* Body */}
      <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>

          {/* Messages */}
          <div style={{ flex: 1, overflowY: 'auto', padding: '12px 0', display: 'flex', flexDirection: 'column' }}>
            {messages.length === 0 && (
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: '#6b6b9a' }}>
                <div style={{ fontSize: '40px', marginBottom: '8px' }}>{meta.icon}</div>
                <div style={{ fontWeight: '600' }}>No messages yet — say hi!</div>
              </div>
            )}
            {messages.map(msg => (
              <MessageBubble key={msg.id} message={msg} currentUser={username} onRead={markRead} />
            ))}
            <TypingIndicator typingUsers={typingUsers} />
            <div ref={bottomRef} />
          </div>

          {/* Input */}
          <MessageInput onSend={sendMessage} onTyping={sendTyping} disabled={!connected} />
        </div>

        <OnlineUsers users={onlineUsers} currentUser={username} />
      </div>
    </div>
  );
}
