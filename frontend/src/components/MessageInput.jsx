import React, { useState, useRef } from 'react';
import EmojiPicker from './EmojiPicker';

export default function MessageInput({ onSend, onTyping, disabled }) {
  const [input, setInput]       = useState('');
  const [showEmoji, setShowEmoji] = useState(false);
  const inputRef = useRef(null);

  const handleSend = () => {
    const text = input.trim();
    if (!text) return;
    onSend(text);
    setInput('');
    setShowEmoji(false);
    inputRef.current?.focus();
  };

  return (
    <div style={{ padding: '12px 16px', borderTop: '1px solid #2d2d4a', background: '#12121f', position: 'relative' }}>

      {/* Emoji picker floats above input */}
      {showEmoji && (
        <div style={{ position: 'absolute', bottom: '68px', right: '16px', zIndex: 9999 }}>
          <EmojiPicker
            onSelect={(emoji) => { setInput(p => p + emoji); setShowEmoji(false); inputRef.current?.focus(); }}
            onClose={() => setShowEmoji(false)}
          />
        </div>
      )}

      <div style={{
        display: 'flex', alignItems: 'center', gap: '8px',
        background: '#1e1e2e', border: '1.5px solid #3d3d5c',
        borderRadius: '24px', padding: '8px 10px 8px 16px',
      }}>
        <input
          ref={inputRef}
          value={input}
          onChange={e => { setInput(e.target.value); onTyping?.(); }}
          onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); } }}
          placeholder={disabled ? 'Connecting to server…' : 'Type a message…'}
          disabled={disabled}
          style={{
            flex: 1, background: 'none', border: 'none', outline: 'none',
            color: '#e0e0f8', fontSize: '14px', fontFamily: 'inherit',
          }}
        />

        {/* Emoji button */}
        <button
          onClick={() => setShowEmoji(p => !p)}
          style={{
            background: showEmoji ? '#3d3d5c' : 'none', border: 'none',
            fontSize: '22px', padding: '4px 6px', borderRadius: '8px',
            cursor: 'pointer', lineHeight: 1,
          }}
          title="Emoji"
        >😊</button>

        {/* Send button */}
        <button
          onClick={handleSend}
          disabled={!input.trim() || disabled}
          style={{
            background: input.trim() && !disabled ? '#6366f1' : '#2d2d4a',
            border: 'none', borderRadius: '50%', width: '36px', height: '36px',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            cursor: input.trim() && !disabled ? 'pointer' : 'default', flexShrink: 0,
          }}
          title="Send"
        >
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <line x1="22" y1="2" x2="11" y2="13"/>
            <polygon points="22 2 15 22 11 13 2 9 22 2"/>
          </svg>
        </button>
      </div>

      <div style={{ fontSize: '11px', color: '#4a4a6a', marginTop: '5px', textAlign: 'center' }}>
        Press Enter to send
      </div>
    </div>
  );
}
