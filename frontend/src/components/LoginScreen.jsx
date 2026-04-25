import React, { useState } from 'react';

export default function LoginScreen({ onLogin }) {
  const [input, setInput] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    const name = input.trim();
    if (name.length < 2) { setError('At least 2 characters required'); return; }
    onLogin(name);
  };

  return (
    <div style={{
      minHeight: '100vh', background: '#0a0a14',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontFamily: "'Inter', sans-serif",
    }}>
      <div style={{
        background: '#12121f', border: '1px solid #2d2d4a', borderRadius: '20px',
        padding: '48px 40px', width: '380px', textAlign: 'center',
        boxShadow: '0 25px 60px rgba(0,0,0,0.5)',
      }}>
        <div style={{ fontSize: '48px', marginBottom: '8px' }}>⚡</div>
        <h1 style={{ color: '#e0e0f8', fontSize: '28px', fontWeight: '800', margin: '0 0 8px' }}>LiveChat</h1>
        <p style={{ color: '#6b6b9a', fontSize: '14px', margin: '0 0 28px' }}>Real-time chat with rooms & emoji</p>

        <form onSubmit={handleSubmit}>
          <input
            type="text"
            value={input}
            onChange={e => { setInput(e.target.value); setError(''); }}
            placeholder="Choose a username…"
            autoFocus
            style={{
              width: '100%', background: '#1e1e2e',
              border: `1.5px solid ${error ? '#ef4444' : '#3d3d5c'}`,
              borderRadius: '12px', padding: '14px 16px', color: '#e0e0f8',
              fontSize: '15px', outline: 'none', fontFamily: 'inherit', boxSizing: 'border-box',
            }}
            onFocus={e => e.target.style.borderColor = '#6366f1'}
            onBlur={e => e.target.style.borderColor = error ? '#ef4444' : '#3d3d5c'}
          />
          {error && <p style={{ color: '#ef4444', fontSize: '12px', marginTop: '6px', textAlign:'left' }}>⚠ {error}</p>}

          <button
            type="submit"
            style={{
              width: '100%', marginTop: '14px',
              background: input.trim() ? '#6366f1' : '#2d2d4a',
              border: 'none', borderRadius: '12px', padding: '14px',
              color: '#fff', fontSize: '15px', fontWeight: '700',
              cursor: input.trim() ? 'pointer' : 'default', fontFamily: 'inherit',
            }}
          >
            Enter Chat →
          </button>
        </form>

        {/* Info badges — display only, not clickable buttons */}
        <div style={{ display: 'flex', gap: '8px', marginTop: '24px', justifyContent: 'center', flexWrap: 'wrap' }}>
          {['💬 Rooms', '😊 Emoji', '✓✓ Receipts', '⌨️ Typing'].map(f => (
            <span key={f} style={{
              background: '#1e1e2e', border: '1px solid #3d3d5c', borderRadius: '20px',
              padding: '4px 12px', fontSize: '12px', color: '#8b8bb8',
              userSelect: 'none',  /* not selectable, just decorative */
            }}>
              {f}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
