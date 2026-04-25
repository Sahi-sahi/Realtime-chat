import React, { useState, useEffect } from 'react';

const ICONS = { general: '💬', tech: '💻', random: '🎲' };

export default function RoomSidebar({ currentRoom, onRoomChange, username, onLogout }) {
  const [rooms, setRooms] = useState([
    { id: 'general', name: 'General', online_count: 0 },
    { id: 'tech',    name: 'Tech',    online_count: 0 },
    { id: 'random',  name: 'Random',  online_count: 0 },
  ]);

  useEffect(() => {
    fetch('http://localhost:9001/api/rooms')
      .then(r => r.json())
      .then(setRooms)
      .catch(() => {}); // keep fallback rooms if backend unreachable
  }, [currentRoom]);

  return (
    <div style={{ width: '220px', background: '#0e0e1a', borderRight: '1px solid #2d2d4a', display: 'flex', flexDirection: 'column', flexShrink: 0 }}>
      {/* Header */}
      <div style={{ padding: '20px 16px 14px', borderBottom: '1px solid #2d2d4a' }}>
        <div style={{ fontSize: '17px', fontWeight: '800', color: '#e0e0f8', display: 'flex', alignItems: 'center', gap: '7px' }}>
          <span>⚡</span> LiveChat
        </div>
        <div style={{ fontSize: '12px', color: '#6b6b9a', marginTop: '3px' }}>Real-time messaging</div>
      </div>

      {/* Rooms */}
      <div style={{ padding: '10px 8px', flex: 1 }}>
        <div style={{ fontSize: '11px', fontWeight: '700', color: '#6b6b9a', textTransform: 'uppercase', letterSpacing: '0.08em', padding: '0 8px', marginBottom: '6px' }}>
          Rooms
        </div>
        {rooms.map(room => {
          const active = room.id === currentRoom;
          return (
            <button key={room.id} onClick={() => onRoomChange(room.id)} style={{
              width: '100%', background: active ? '#6366f1' : 'none', border: 'none',
              borderRadius: '8px', padding: '9px 10px', cursor: 'pointer',
              display: 'flex', alignItems: 'center', gap: '9px', marginBottom: '3px', textAlign: 'left',
            }}
              onMouseEnter={e => { if (!active) e.currentTarget.style.background = '#1e1e2e'; }}
              onMouseLeave={e => { if (!active) e.currentTarget.style.background = 'none'; }}
            >
              <span style={{ fontSize: '17px' }}>{ICONS[room.id] || '💬'}</span>
              <div>
                <div style={{ fontSize: '13px', fontWeight: '600', color: active ? '#fff' : '#c8c8e8' }}>
                  # {room.name}
                </div>
                <div style={{ fontSize: '11px', color: active ? 'rgba(255,255,255,0.65)' : '#6b6b9a' }}>
                  {room.online_count} online
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Footer */}
      <div style={{ padding: '12px 14px', borderTop: '1px solid #2d2d4a', display: 'flex', alignItems: 'center', gap: '9px' }}>
        <div style={{
          width: '30px', height: '30px', borderRadius: '50%', background: '#6366f1', flexShrink: 0,
          display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: '700', fontSize: '13px',
        }}>
          {username[0]?.toUpperCase()}
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: '13px', fontWeight: '600', color: '#e0e0f8', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{username}</div>
          <div style={{ fontSize: '11px', color: '#22c55e' }}>● Online</div>
        </div>
        <button onClick={onLogout} title="Logout" style={{
          background: 'none', border: 'none', cursor: 'pointer', color: '#6b6b9a', fontSize: '16px', padding: '4px',
        }}
          onMouseEnter={e => e.currentTarget.style.color = '#ef4444'}
          onMouseLeave={e => e.currentTarget.style.color = '#6b6b9a'}
        >⏻</button>
      </div>
    </div>
  );
}
