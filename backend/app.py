from flask import Flask, request, jsonify
from flask_socketio import SocketIO, join_room, emit
from flask_cors import CORS
from datetime import datetime
import uuid, threading, time, random, urllib.request, urllib.error, json

app = Flask(__name__)
app.config['SECRET_KEY'] = 'livechat-secret-key'
CORS(app, origins=["*"])
socketio = SocketIO(app, cors_allowed_origins="*", async_mode='threading')

# ── Room definitions ──────────────────────────────────────────────────────────
rooms = {
    "general": {"name": "General", "description": "Welcome to General chat!", "messages": []},
    "tech":    {"name": "Tech",    "description": "Tech talk and code sharing",  "messages": []},
    "random":  {"name": "Random",  "description": "Off-topic fun",               "messages": []},
}

online_users = {}

BOT_USERS = {
    "general": [
        {"username": "Alice",   "avatar_color": "#ec4899", "personality": "friendly and cheerful, loves chatting about everyday life"},
        {"username": "Bob",     "avatar_color": "#14b8a6", "personality": "chill and humorous, likes to joke around"},
        {"username": "Charlie", "avatar_color": "#f59e0b", "personality": "curious and thoughtful, asks follow-up questions"},
    ],
    "tech": [
        {"username": "Dave", "avatar_color": "#8b5cf6", "personality": "a software engineer who loves Python, React, and clean code"},
    ],
    "random": [
        {"username": "Eve",   "avatar_color": "#ef4444", "personality": "fun and spontaneous, talks about food, movies, and hobbies"},
        {"username": "Frank", "avatar_color": "#06b6d4", "personality": "laid-back and friendly, shares random interesting facts"},
    ],
}

SEED_MESSAGES = {
    "general": [
        ("Alice",   "Hey everyone! Welcome to LiveChat 👋"),
        ("Bob",     "Hey Alice! Great to be here 😊"),
        ("Charlie", "This real-time chat is awesome! 🔥"),
        ("Alice",   "Feel free to chat about anything!"),
        ("Bob",     "We're always around 😄"),
    ],
    "tech": [
        ("Dave", "Welcome to #tech! Ask me anything about code 💻"),
        ("Dave", "Python, React, databases — I'm here for it all 🐍⚛️"),
    ],
    "random": [
        ("Eve",   "Random room — anything goes here 🎲"),
        ("Frank", "Tell us something fun! 😄"),
        ("Eve",   "We love chatting about literally everything 👀"),
    ],
}

def make_seed_message(username, content, room):
    color = next((u["avatar_color"] for u in BOT_USERS.get(room, []) if u["username"] == username), "#6366f1")
    return {
        "id": str(uuid.uuid4()), "username": username, "avatar_color": color,
        "content": content, "type": "text",
        "timestamp": datetime.utcnow().isoformat(), "read_by": [username],
    }

for room_id, convos in SEED_MESSAGES.items():
    for username, content in convos:
        rooms[room_id]["messages"].append(make_seed_message(username, content, room_id))

def get_room_users(room_id):
    real  = [{"username": u["username"], "avatar_color": u["avatar_color"]} for u in online_users.values() if u["room"] == room_id]
    bots  = BOT_USERS.get(room_id, [])
    taken = {u["username"] for u in real}
    return real + [b for b in bots if b["username"] not in taken]

# ── Claude AI reply ───────────────────────────────────────────────────────────
def get_ai_reply(bot, user_message, room, recent_messages):
    """Call Claude API to generate a smart, context-aware reply."""
    try:
        # Build recent conversation context (last 6 messages)
        context = ""
        for m in recent_messages[-6:]:
            if m.get("type") == "system":
                continue
            context += f"{m['username']}: {m['content']}\n"

        system_prompt = (
            f"You are {bot['username']}, a person in a group chat room called #{room}. "
            f"Your personality: {bot['personality']}. "
            f"Reply naturally to the latest message in the conversation. "
            f"Keep replies SHORT — 1 or 2 sentences max, like a real chat message. "
            f"Use casual language. Occasionally use 1 relevant emoji. "
            f"NEVER say you are an AI. Never use formal language. "
            f"Always reply specifically to what was just said — be relevant and natural."
        )

        payload = json.dumps({
            "model": "claude-haiku-4-5-20251001",
            "max_tokens": 120,
            "system": system_prompt,
            "messages": [{"role": "user", "content": f"Conversation so far:\n{context}\nReply to the last message from {user_message['username']}: \"{user_message['content']}\""}]
        }).encode("utf-8")

        req = urllib.request.Request(
            "https://api.anthropic.com/v1/messages",
            data=payload,
            headers={
                "Content-Type": "application/json",
                "anthropic-version": "2023-06-01",
                "x-api-key": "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",   # Handled by the environment
            },
            method="POST"
        )
        with urllib.request.urlopen(req, timeout=8) as resp:
            data = json.loads(resp.read())
            return data["content"][0]["text"].strip()

    except Exception as e:
        print(f"AI reply error: {e}")
        # Fallback replies that are at least vaguely relevant
        fallbacks = [
            f"Hmm, interesting! Tell me more about that 🤔",
            f"Ha, that's a good one! 😄",
            f"Oh really? I didn't know that!",
            f"That's a great point actually 👌",
            f"Totally, what made you think of that?",
        ]
        return random.choice(fallbacks)

# ── REST API ──────────────────────────────────────────────────────────────────
@app.route('/api/rooms', methods=['GET'])
def get_rooms():
    return jsonify([{
        'id': rid, 'name': r['name'], 'description': r['description'],
        'online_count': len(get_room_users(rid))
    } for rid, r in rooms.items()])

@app.route('/api/rooms/<room_id>/history', methods=['GET'])
def get_history(room_id):
    if room_id not in rooms:
        return jsonify({'error': 'Room not found'}), 404
    return jsonify(rooms[room_id]['messages'][-50:])

# ── Socket events ─────────────────────────────────────────────────────────────
@socketio.on('join')
def handle_join(data):
    username     = data.get('username', 'Anonymous')
    room         = data.get('room', 'general')
    avatar_color = data.get('avatar_color', '#6366f1')

    online_users[request.sid] = {'username': username, 'room': room, 'avatar_color': avatar_color}
    join_room(room)

    all_users = get_room_users(room)
    emit('user_joined',  {'username': username, 'avatar_color': avatar_color, 'users': all_users}, room=room)
    emit('room_history', {'messages': rooms[room]['messages'][-50:]})
    emit('room_users',   {'users': all_users})

    # Greet the new user
    def bot_greet():
        time.sleep(1.2)
        bots = BOT_USERS.get(room, [])
        if not bots:
            return
        bot = bots[0]
        greets = [
            f"Hey {username}! Welcome to #{rooms[room]['name']} 👋",
            f"Welcome {username}! Great to have you here 😊",
            f"Hey {username}! Hope you enjoy the chat 🎉",
        ]
        _send_bot_message(bot, random.choice(greets), room)

        if len(bots) > 1:
            time.sleep(1.8)
            _send_bot_message(bots[1], "Nice to meet you! 😄", room)

    threading.Thread(target=bot_greet, daemon=True).start()
    start_bot_loop(room)

@socketio.on('send_message')
def handle_message(data):
    user = online_users.get(request.sid)
    if not user:
        return
    room = data.get('room', 'general')
    message = {
        'id': str(uuid.uuid4()), 'username': user['username'],
        'avatar_color': user['avatar_color'], 'content': data.get('content', ''),
        'type': data.get('type', 'text'), 'timestamp': datetime.utcnow().isoformat(),
        'read_by': [user['username']],
    }
    if room in rooms:
        rooms[room]['messages'].append(message)
        rooms[room]['messages'] = rooms[room]['messages'][-200:]

    emit('receive_message', message, room=room)

    # Pick a bot and get an AI-generated reply
    def bot_reply():
        bots = BOT_USERS.get(room, [])
        if not bots:
            return
        bot = random.choice(bots)

        # Show typing indicator while AI is thinking
        socketio.emit('user_typing', {'username': bot['username']}, room=room)

        # Get smart AI reply based on actual message content
        reply_text = get_ai_reply(bot, message, room, rooms[room]['messages'])

        socketio.emit('user_stop_typing', {'username': bot['username']}, room=room)

        reply_msg = _send_bot_message(bot, reply_text, room)

        # Mark user's message as read
        socketio.emit('read_receipt', {
            'message_id': message['id'],
            'read_by': [user['username'], bot['username']]
        }, room=room)

    threading.Thread(target=bot_reply, daemon=True).start()

@socketio.on('typing')
def handle_typing(data):
    user = online_users.get(request.sid)
    if user:
        emit('user_typing', {'username': user['username']}, room=data.get('room'), include_self=False)

@socketio.on('stop_typing')
def handle_stop_typing(data):
    user = online_users.get(request.sid)
    if user:
        emit('user_stop_typing', {'username': user['username']}, room=data.get('room'), include_self=False)

@socketio.on('mark_read')
def handle_mark_read(data):
    user = online_users.get(request.sid)
    if not user:
        return
    room, message_id = data.get('room'), data.get('message_id')
    if room in rooms:
        for msg in rooms[room]['messages']:
            if msg['id'] == message_id:
                if user['username'] not in msg['read_by']:
                    msg['read_by'].append(user['username'])
                emit('read_receipt', {'message_id': message_id, 'read_by': msg['read_by']}, room=room)
                break

@socketio.on('disconnect')
def handle_disconnect():
    user = online_users.pop(request.sid, None)
    if user:
        emit('user_left', {'username': user['username'], 'users': get_room_users(user['room'])}, room=user['room'])

# ── Helpers ───────────────────────────────────────────────────────────────────
def _send_bot_message(bot, content, room):
    msg = {
        "id": str(uuid.uuid4()), "username": bot["username"],
        "avatar_color": bot["avatar_color"], "content": content,
        "type": "text", "timestamp": datetime.utcnow().isoformat(),
        "read_by": [bot["username"]],
    }
    rooms[room]["messages"].append(msg)
    socketio.emit('receive_message', msg, room=room)
    return msg

# ── Bot idle chat loop ────────────────────────────────────────────────────────
_bot_loops_started = set()

def start_bot_loop(room):
    if room in _bot_loops_started:
        return
    _bot_loops_started.add(room)

    idle_lines = {
        "general": ["How's everyone doing? 😊", "Quiet today huh? 🙂", "Anyone up to something fun? 🎉", "Coffee break ☕", "Love this chat app ⚡"],
        "tech":    ["Just fixed a nasty bug 🐛", "Anyone using AI tools lately? 🤖", "Clean code = happy life 💻", "What's your fav Python library?"],
        "random":  ["What's for dinner tonight? 🍕", "Anyone watching anything good? 📺", "Tell me something random! 🎲", "Friday vibes 🎉"],
    }

    def loop():
        while True:
            time.sleep(random.randint(25, 45))
            bots = BOT_USERS.get(room, [])
            if not bots:
                continue
            if not any(u['room'] == room for u in online_users.values()):
                continue
            bot  = random.choice(bots)
            line = random.choice(idle_lines.get(room, ["Hey! 👋"]))
            socketio.emit('user_typing', {'username': bot['username']}, room=room)
            time.sleep(random.uniform(1.0, 2.0))
            socketio.emit('user_stop_typing', {'username': bot['username']}, room=room)
            _send_bot_message(bot, line, room)

    threading.Thread(target=loop, daemon=True).start()

if __name__ == '__main__':
    print("🚀 Server running on http://localhost:9001")
    print("🤖 Bots: Alice, Bob, Charlie (general) | Dave (tech) | Eve, Frank (random)")
    print("🧠 Bot replies powered by Claude AI")
    socketio.run(app, debug=False, host='0.0.0.0', port=9001)
