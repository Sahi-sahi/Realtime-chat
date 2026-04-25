/**
 * index.js — React Application Entry Point
 * ==========================================
 * WHY THIS FILE EXISTS:
 *   This is the webpack/CRA entry point. It mounts the React application
 *   into the #root div defined in public/index.html.
 *   StrictMode enables extra warnings during development.
 */

import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';

// Reset browser default styles
const style = document.createElement('style');
style.textContent = `
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  body { background: #0a0a14; overflow: hidden; }
  ::-webkit-scrollbar { width: 5px; }
  ::-webkit-scrollbar-track { background: transparent; }
  ::-webkit-scrollbar-thumb { background: #3d3d5c; border-radius: 10px; }
  ::-webkit-scrollbar-thumb:hover { background: #6366f1; }
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');
`;
document.head.appendChild(style);

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
