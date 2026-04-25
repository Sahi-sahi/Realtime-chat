import React from 'react';

export default function OnlineUsers({ users, currentUser }) {
  return (
    <div style={{ width: '200px', background: '#16162a', borderLeft: '1px solid #2d2d4a', padding: '14px 10px', overflowY: 'auto', flexShrink: 0 }}>
      <div style={{ fontSize: '11px', fontWeight: '700', color: '#6b6b9a', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '5px' }}>
        <span style={{ width: '7px', height: '7px', borderRadius: '50%', background: '#22c55e', display: 'inline-block' }} />
        Online — {users.length}
      </div>
      {users.map(user => (
        <div key={user.username} style={{ display: 'flex', alignItems: 'center', gap: '9px', marginBottom: '10px' }}>
          <div style={{ position: 'relative' }}>
            <div style={{
              width: '34px', height: '34px', borderRadius: '50%', background: user.avatar_color || '#6366f1',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              color: '#fff', fontWeight: '700', fontSize: '13px',
            }}>
              {user.username[0].toUpperCase()}
            </div>
            <span style={{ position: 'absolute', bottom: '1px', right: '1px', width: '9px', height: '9px', borderRadius: '50%', background: '#22c55e', border: '2px solid #12121f' }} />
          </div>
          <div>
            <div style={{ fontSize: '13px', fontWeight: '600', color: user.username === currentUser ? '#6366f1' : '#c8c8e8' }}>
              {user.username}
            </div>
            {user.username === currentUser && <div style={{ fontSize: '11px', color: '#6b6b9a' }}>You</div>}
          </div>
        </div>
      ))}
    </div>
  );
}
