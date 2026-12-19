const me = JSON.parse(localStorage.getItem('user') || 'null');

if (!me) {
    location.href = './index.html';
}

// ---------- State ----------
const state = {
    friends: [],
    groups: [],
    active: null, // { type: 'private' | 'group', id, name }
    unread: {},
};

const keyOf = (type, id) => `${type}:${String(id)}`;

// ---------- DOM ----------
const $ = (id) => document.getElementById(id);

const friendsList = $('friendsList');
const groupsList = $('groupsList');
const messagesEl = $('messages');
const form = $('messageForm');
const input = $('messageInput');
const typingEl = $('typing');

$('meName').textContent = me.userName || me.name || '';

function logout() {
    localStorage.removeItem('user');
    location.href = '/';
}

$('logoutBtn').addEventListener('click', logout);

// ---------- HTTP helper ----------

const API_BASE = 'http://localhost:3000';


async function api(path, options = {}) {
    const res = await fetch(`${API_BASE}${path}`, {
        ...options,
        credentials: 'include',
        headers: {
            ...(options.headers || {})
        }
    });

    if (res.status === 401) {
        logout();
        return null;
    }

    const contentType = res.headers.get('content-type');

    if (!contentType?.includes('application/json')) {
        const text = await res.text();
        console.error('Invalid response:', path, res.status, text);
        throw new Error(`Expected JSON but received ${contentType}`);
    }

    const data = await res.json();

    if (!res.ok) {
        console.error('API Error:', path, res.status, data);
        throw new Error(data.message || `Request failed: ${res.status}`);
    }

    return data;
}


// ---------- Render ----------
function renderLists() {
    // Friends / Mutual Followers
    friendsList.innerHTML = '';

    state.friends.forEach((f) => {
        const friendId = String(f._id);

        const li = document.createElement('li');

        li.className =
            state.active?.type === 'private' &&
            state.active.id === friendId
                ? 'active'
                : '';

        li.innerHTML = `
            <span class="dot ${f.online ? 'on' : ''}"></span>
            <span class="name"></span>
            <span class="badge"></span>
        `;

        li.querySelector('.name').textContent = f.userName || '';
        li.querySelector('.badge').textContent =
            state.unread[keyOf('private', friendId)] || '';

        li.onclick = () => {
            openChat('private', friendId, f.userName);
        };

        friendsList.appendChild(li);
    });

    // Groups
    groupsList.innerHTML = '';

    state.groups.forEach((g) => {
        const groupId = String(g._id);

        const li = document.createElement('li');

        li.className =
            state.active?.type === 'group' &&
            state.active.id === groupId
                ? 'active'
                : '';

        li.innerHTML = `
            <span class="group-icon">#</span>
            <span class="name"></span>
            <span class="badge"></span>
        `;

        li.querySelector('.name').textContent =
            `${g.name} (${g.membersCount ?? g.users?.length ?? 0})`;

        li.querySelector('.badge').textContent =
            state.unread[keyOf('group', groupId)] || '';

        li.onclick = () => {
            openChat('group', groupId, g.name);
        };

        groupsList.appendChild(li);
    });
}

// ---------- Messages ----------
function appendMessage(msg) {
    const div = document.createElement('div');

    const myId = String(me._id || me.id);
    const senderId = String(msg.from?._id || msg.from?.id || '');

    const mine = senderId === myId;

    div.className = `msg ${mine ? 'mine' : ''}`;

    const meta = document.createElement('div');
    meta.className = 'meta';

    const time = new Date(msg.createdAt).toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
    });

    meta.textContent = mine
        ? time
        : `${msg.from?.userName || 'User'} · ${time}`;

    const text = document.createElement('div');
    text.textContent = msg.text || '';

    div.append(meta, text);

    messagesEl.appendChild(div);
    messagesEl.scrollTop = messagesEl.scrollHeight;
}

// ---------- Open Chat ----------
async function openChat(type, id, name) {
    id = String(id);

    state.active = { type, id, name };

    state.unread[keyOf(type, id)] = 0;

    $('chatTitle').textContent =
        type === 'group' ? `# ${name}` : name;

    typingEl.textContent = '';

    form.hidden = false;

    renderLists();

    messagesEl.innerHTML = '';

    try {
        const response = await api(`/api/message/${type}/${id}`);

        if (!response) return;

        const history = Array.isArray(response)
            ? response
            : response.data || [];

        history.forEach(appendMessage);

        input.focus();

    } catch (error) {
        console.error('Failed to load messages:', error);
        alert('Failed to load messages');
    }
}

// ---------- Socket ----------


const socket = io('http://localhost:3000', {
    withCredentials: true,
});

socket.on('connect', () => {
    setStatus(true);
});

socket.on('disconnect', () => {
    setStatus(false);
});

socket.on('connect_error', (err) => {
    console.error('Socket connection error:', err);

    if (err.message === 'UNAUTHORIZED') {
        logout();
    }
});

// ---------- Connection Status ----------
function setStatus(online) {
    const el = $('connStatus');

    el.textContent = online ? 'online' : 'offline';
    el.className = `status ${online ? 'online' : 'offline'}`;
}

// ---------- Incoming Messages ----------
function handleIncoming(type, msg) {
    const myId = String(me._id || me.id);

    const fromId = String(
        msg.from?._id || msg.from?.id || ''
    );

    const toId = String(
        msg.to?._id || msg.to?.id || msg.to || ''
    );

    const chatId =
        type === 'group'
            ? toId
            : fromId === myId
                ? toId
                : fromId;

    if (!chatId) return;

    if (
        state.active?.type === type &&
        state.active.id === chatId
    ) {
        appendMessage(msg);
        typingEl.textContent = '';
    } else {
        const k = keyOf(type, chatId);

        state.unread[k] = (state.unread[k] || 0) + 1;

        renderLists();
    }
}

socket.on('private:message', (msg) => {
    handleIncoming('private', msg);
});

socket.on('group:message', (msg) => {
    handleIncoming('group', msg);
});

// ---------- Presence ----------
socket.on('presence:online', ({ userId }) => {
    setFriendOnline(userId, true);
});

socket.on('presence:offline', ({ userId }) => {
    setFriendOnline(userId, false);
});

function setFriendOnline(userId, online) {
    const friend = state.friends.find(
        (f) => String(f._id) === String(userId)
    );

    if (friend) {
        friend.online = online;
        renderLists();
    }
}

// ---------- Typing ----------
let typingTimer;

socket.on('typing', ({ from, groupId }) => {
    const active = state.active;

    const fromId = String(from?._id || from?.id || '');

    const relevant = groupId
        ? active?.type === 'group' &&
          active.id === String(groupId)
        : active?.type === 'private' &&
          active.id === fromId;

    if (!relevant) return;

    typingEl.textContent =
        `${from?.userName || from?.name || 'User'} is typing...`;

    clearTimeout(typingTimer);

    typingTimer = setTimeout(() => {
        typingEl.textContent = '';
    }, 1500);
});

// ---------- Send Message ----------
form.addEventListener('submit', (e) => {
    e.preventDefault();

    const text = input.value.trim();

    if (!text || !state.active) return;

    const { type, id } = state.active;

    const event =
        type === 'group' ? 'group:send' : 'private:send';

    const payload =
        type === 'group'
            ? { groupId: id, text }
            : { to: id, text };

    socket.emit(event, payload, (res) => {
        if (!res?.ok) {
            alert(res?.error || 'Failed to send message');
            return;
        }
    });

    input.value = '';
});

// ---------- Typing Event ----------
let lastTyping = 0;

input.addEventListener('input', () => {
    if (!state.active || Date.now() - lastTyping < 800) {
        return;
    }

    lastTyping = Date.now();

    const { type, id } = state.active;

    socket.emit(
        'typing',
        type === 'group'
            ? { groupId: id }
            : { to: id }
    );
});

// ---------- Init ----------
(async function init() {
    try {
        const [friendsResponse, groupsResponse] = await Promise.all([
            api('/api/follow/mutual'),
            api('/api/groups'),
        ]);

        if (!friendsResponse || !groupsResponse) return;

        state.friends = Array.isArray(friendsResponse)
            ? friendsResponse
            : friendsResponse.data || [];

        state.groups = Array.isArray(groupsResponse)
            ? groupsResponse
            : groupsResponse.data || [];

        renderLists();

    } catch (error) {
        console.error('Failed to initialize chat:', error);
        alert('Failed to load friends and groups');
    }
})();
