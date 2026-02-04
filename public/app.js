// Get DOM elements
const messagesDiv = document.getElementById('messages');
const messageInput = document.getElementById('message-input');
const sendBtn = document.getElementById('send-btn');
const currentUserSpan = document.getElementById('current-user');
const changeUsernameBtn = document.getElementById('change-username-btn');
const usernameModal = document.getElementById('username-modal');
const usernameInput = document.getElementById('username-input');
const saveUsernameBtn = document.getElementById('save-username-btn');

let ws = null;

// Get username from cookie
function getUsernameFromCookie() {
  const cookies = document.cookie.split(';');
  for (const cookie of cookies) {
    const [name, value] = cookie.trim().split('=');
    if (name === 'username') {
      return decodeURIComponent(value);
    }
  }
  return null;
}

// Set username cookie
function setUsernameCookie(username) {
  document.cookie = `username=${encodeURIComponent(username)}; path=/; max-age=31536000`;
}

// Initialize username
function initUsername() {
  let username = getUsernameFromCookie();
  if (!username) {
    usernameModal.classList.add('show');
  } else {
    currentUserSpan.textContent = username;
    connectWebSocket();
  }
}

// Connect to WebSocket
function connectWebSocket() {
  const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
  const wsUrl = `${protocol}//${window.location.host}`;
  
  ws = new WebSocket(wsUrl);
  
  ws.onopen = () => {
    console.log('Connected to chat');
    addSystemMessage('Connected to chat');
  };
  
  ws.onmessage = (event) => {
    const message = event.data;
    
    // Check if it's a system message (join/leave)
    if (message.includes('has entered the chat') || message.includes('has left the chat')) {
      addSystemMessage(message);
    } else {
      addMessage(message);
    }
  };
  
  ws.onclose = () => {
    console.log('Disconnected from chat');
    addSystemMessage('Disconnected from chat. Refresh to reconnect.');
  };
  
  ws.onerror = (error) => {
    console.error('WebSocket error:', error);
    addSystemMessage('Connection error');
  };
}

// Add message to chat
function addMessage(text) {
  const messageEl = document.createElement('div');
  messageEl.className = 'message';
  messageEl.innerHTML = `<div class="message-content">${escapeHtml(text)}</div>`;
  messagesDiv.appendChild(messageEl);
  scrollToBottom();
}

// Add system message
function addSystemMessage(text) {
  const messageEl = document.createElement('div');
  messageEl.className = 'message system';
  messageEl.innerHTML = `<div class="message-content">${escapeHtml(text)}</div>`;
  messagesDiv.appendChild(messageEl);
  scrollToBottom();
}

// Escape HTML to prevent XSS
function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

// Scroll to bottom of messages
function scrollToBottom() {
  messagesDiv.scrollTop = messagesDiv.scrollHeight;
}

// Send message
function sendMessage() {
  const message = messageInput.value.trim();
  if (message && ws && ws.readyState === WebSocket.OPEN) {
    ws.send(message);
    messageInput.value = '';
  }
}

// Event listeners
sendBtn.addEventListener('click', sendMessage);

messageInput.addEventListener('keypress', (e) => {
  if (e.key === 'Enter') {
    sendMessage();
  }
});

changeUsernameBtn.addEventListener('click', () => {
  usernameInput.value = getUsernameFromCookie() || '';
  usernameModal.classList.add('show');
});

saveUsernameBtn.addEventListener('click', () => {
  const username = usernameInput.value.trim();
  if (username) {
    setUsernameCookie(username);
    currentUserSpan.textContent = username;
    usernameModal.classList.remove('show');
    
    // Reconnect with new username
    if (ws) {
      ws.close();
    }
    setTimeout(() => {
      messagesDiv.innerHTML = '';
      connectWebSocket();
    }, 100);
  }
});

usernameInput.addEventListener('keypress', (e) => {
  if (e.key === 'Enter') {
    saveUsernameBtn.click();
  }
});

// Initialize on page load
initUsername();
