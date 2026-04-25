import React, { useEffect, useRef } from 'react';

function timeAgo(iso) {
  const diff = Math.floor((Date.now() - new Date(iso)) / 1000);
  if (diff < 60) return 'just now';
  if (diff < 3600) return `${Math.floor(diff/60)}m ago`;
  return new Date(iso).toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'});
}

export default function MessageBubble({ message, currentUser, onRead }) {
  const ref = useRef(null);

  useEffect(() => {
    if (!message.id || message.type === 'system') return;
    const obs = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { onRead?.(message.id); obs.disconnect(); }
    }, { threshold: 0.5 });
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, [message.id, onRead]);

  if (message.type === 'system') {
    return (
      <div style={{ textAlign: 'center', margin: '6px 0' }}>
        <span style={{ background: '#2d2d4a', color: '#8b8bb8', fontSize: '12px', padding: '3px 12px', borderRadius: '20px' }}>
          {message.content}
        </span>
      </div>
    );
  }

  const isOwn = message.username === currentUser;
  const seenByOthers = (message.read_by || []).filter(u => u !== message.username);

  return (
    <div ref={ref} style={{
      display: 'flex', flexDirection: isOwn ? 'row-reverse' : 'row',
      alignItems: 'flex-end', gap: '8px', margin: '4px 16px',
    }}>
      {!isOwn && (
        <div style={{
          width: '32px', height: '32px', borderRadius: '50%', flexShrink: 0,
          background: message.avatar_color || '#6366f1',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          color: '#fff', fontWeight: '700', fontSize: '13px',
        }}>
          {(message.username||'?')[0].toUpperCase()}
        </div>
      )}

      <div style={{ maxWidth: '65%' }}>
        {!isOwn && (
          <div style={{ fontSize: '11px', color: message.avatar_color || '#6366f1', fontWeight: '600', marginBottom: '3px', marginLeft: '12px' }}>
            {message.username}
          </div>
        )}
        <div style={{
          padding: '10px 14px', fontSize: '14px', lineHeight: '1.45', wordBreak: 'break-word',
          background: isOwn ? '#6366f1' : '#2a2a42', color: isOwn ? '#fff' : '#f0f0ff',
          borderRadius: isOwn ? '18px 18px 4px 18px' : '18px 18px 18px 4px',
          boxShadow: isOwn ? '0 2px 12px rgba(99,102,241,0.3)' : '0 2px 8px rgba(0,0,0,0.2)',
        }}>
          {message.content}
        </div>
        <div style={{
          display: 'flex', gap: '4px', marginTop: '3px', fontSize: '11px', color: '#6b6b9a',
          justifyContent: isOwn ? 'flex-end' : 'flex-start',
          marginLeft: isOwn ? 0 : '4px', marginRight: isOwn ? '4px' : 0,
        }}>
          <span>{timeAgo(message.timestamp)}</span>
          {isOwn && (
            <span style={{ fontWeight: '700', color: seenByOthers.length > 0 ? '#22c55e' : '#6b6b9a' }}
              title={seenByOthers.length > 0 ? `Seen by: ${seenByOthers.join(', ')}` : 'Sent'}>
              {seenByOthers.length > 0 ? '✓✓' : '✓'}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
