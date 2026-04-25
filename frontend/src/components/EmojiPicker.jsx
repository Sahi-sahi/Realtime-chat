import React, { useEffect, useRef } from 'react';

const EMOJIS = {
  'Faces':    ['😀','😂','😍','🥰','😎','😭','😤','😡','🤯','😱','🥳','😏','🙂','😇','🤩'],
  'Gestures': ['👍','👎','👏','🙌','🤝','🙏','✊','👋','💪','✌️','🤞','🤟','👌','🤌'],
  'Hearts':   ['❤️','🧡','💛','💚','💙','💜','🖤','💔','💕','💖','💯','🔥','✨','🎉','⭐'],
  'Animals':  ['🐶','🐱','🐻','🐼','🦊','🐯','🦁','🐸','🐵','🐔','🦅','🐬','🦋','🐢'],
  'Food':     ['🍕','🍔','🌮','🍣','🍜','🎂','🍩','🍎','🍊','🍇','🍓','🥝','🥑','☕'],
};

export default function EmojiPicker({ onSelect, onClose }) {
  const ref = useRef(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) onClose(); };
      document.addEventListener('mousedown', handler);
      return () => document.removeEventListener('mousedown', handler);
    }, 150);
    return () => clearTimeout(timer);
  }, [onClose]);

  return (
    <div ref={ref} style={{
      width: '280px', maxHeight: '240px', overflowY: 'auto',
      background: '#1e1e2e', border: '1px solid #4a4a6a',
      borderRadius: '12px', padding: '10px',
      boxShadow: '0 -8px 32px rgba(0,0,0,0.6)',
    }}>
      {Object.entries(EMOJIS).map(([cat, emojis]) => (
        <div key={cat} style={{ marginBottom: '8px' }}>
          <div style={{ fontSize: '11px', color: '#8b8bb8', fontWeight: '600', marginBottom: '4px', textTransform: 'uppercase' }}>
            {cat}
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '2px' }}>
            {emojis.map(e => (
              <button key={e} onClick={() => onSelect(e)} style={{
                background: 'none', border: 'none', fontSize: '22px',
                padding: '3px', cursor: 'pointer', borderRadius: '6px', lineHeight: 1,
              }}
                onMouseEnter={ev => ev.currentTarget.style.background = '#3d3d5c'}
                onMouseLeave={ev => ev.currentTarget.style.background = 'none'}
              >{e}</button>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
