import React from 'react';

export default function TypingIndicator({ typingUsers }) {
  if (!typingUsers || typingUsers.length === 0) return null;
  const label = typingUsers.length === 1 ? `${typingUsers[0]} is typing` : `${typingUsers.length} people are typing`;
  return (
    <>
      <style>{`@keyframes tdot{0%,60%,100%{transform:translateY(0)}30%{transform:translateY(-5px)}}`}</style>
      <div style={{ display: 'flex', alignItems: 'center', gap: '7px', padding: '4px 20px', color: '#8b8bb8', fontSize: '13px', fontStyle: 'italic' }}>
        <div style={{ display: 'flex', gap: '3px', alignItems: 'center' }}>
          {[0, 0.2, 0.4].map((d, i) => (
            <span key={i} style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#6366f1', display: 'inline-block', animation: `tdot 1.2s ${d}s infinite ease-in-out` }} />
          ))}
        </div>
        {label}…
      </div>
    </>
  );
}
