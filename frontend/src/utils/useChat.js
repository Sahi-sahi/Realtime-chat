import { useState, useEffect, useRef, useCallback } from 'react';
import socket from './socket';

const COLORS = ['#6366f1','#ec4899','#14b8a6','#f59e0b','#ef4444','#8b5cf6','#06b6d4','#84cc16'];

export function useChat(username, room) {
  const [messages,    setMessages]    = useState([]);
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [typingUsers, setTypingUsers] = useState([]);
  const [connected,   setConnected]   = useState(false);
  const typingTimer = useRef(null);
  const avatarColor = COLORS[username.charCodeAt(0) % COLORS.length];

  useEffect(() => {
    if (!username || !room) return;

    function onConnect() {
      setConnected(true);
      socket.emit('join', { username, room, avatar_color: avatarColor });
    }
    function onDisconnect()    { setConnected(false); }
    function onHistory(data)   { setMessages(data.messages || []); }

    // room_users fires right after join — gives full list including bots
    function onRoomUsers(data) { setOnlineUsers(data.users || []); }

    function onMessage(msg)    { setMessages(prev => [...prev, msg]); }

    function onUserJoined({ username: who, users }) {
      setOnlineUsers(users || []);
      setMessages(prev => [...prev, {
        id: 'sys' + Date.now(), type: 'system',
        content: `${who} joined the room`, timestamp: new Date().toISOString()
      }]);
    }
    function onUserLeft({ username: who, users }) {
      setOnlineUsers(users || []);
      setMessages(prev => [...prev, {
        id: 'sys' + Date.now(), type: 'system',
        content: `${who} left the room`, timestamp: new Date().toISOString()
      }]);
    }
    function onTyping({ username: who })     { setTypingUsers(p => p.includes(who) ? p : [...p, who]); }
    function onStopTyping({ username: who }) { setTypingUsers(p => p.filter(u => u !== who)); }
    function onReceipt({ message_id, read_by }) {
      setMessages(p => p.map(m => m.id === message_id ? { ...m, read_by } : m));
    }

    socket.on('connect',          onConnect);
    socket.on('disconnect',       onDisconnect);
    socket.on('room_history',     onHistory);
    socket.on('room_users',       onRoomUsers);
    socket.on('receive_message',  onMessage);
    socket.on('user_joined',      onUserJoined);
    socket.on('user_left',        onUserLeft);
    socket.on('user_typing',      onTyping);
    socket.on('user_stop_typing', onStopTyping);
    socket.on('read_receipt',     onReceipt);

    if (socket.connected) {
      onConnect();
    } else {
      socket.connect();
    }

    return () => {
      socket.off('connect',          onConnect);
      socket.off('disconnect',       onDisconnect);
      socket.off('room_history',     onHistory);
      socket.off('room_users',       onRoomUsers);
      socket.off('receive_message',  onMessage);
      socket.off('user_joined',      onUserJoined);
      socket.off('user_left',        onUserLeft);
      socket.off('user_typing',      onTyping);
      socket.off('user_stop_typing', onStopTyping);
      socket.off('read_receipt',     onReceipt);
      socket.disconnect();
      setConnected(false);
    };
  }, [username, room, avatarColor]);

  const sendMessage = useCallback((content) => {
    if (!content.trim() || !socket.connected) return;
    socket.emit('send_message', { content, room, type: 'text' });
    socket.emit('stop_typing', { room });
    clearTimeout(typingTimer.current);
  }, [room]);

  const sendTyping = useCallback(() => {
    if (!socket.connected) return;
    socket.emit('typing', { room });
    clearTimeout(typingTimer.current);
    typingTimer.current = setTimeout(() => socket.emit('stop_typing', { room }), 2000);
  }, [room]);

  const markRead = useCallback((messageId) => {
    socket.emit('mark_read', { message_id: messageId, room });
  }, [room]);

  return { messages, onlineUsers, typingUsers, connected, avatarColor, sendMessage, sendTyping, markRead };
}
