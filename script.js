const socket = io();

const messageForm = document.getElementById('message-form');
const messageInput = document.getElementById('message-input');
const messages = document.getElementById('messages');
const fileForm = document.getElementById('file-form');

// Simulated user ID (in a real app, this would come from auth)
const userId = Math.random().toString(36).substring(7);

// Handle form submission for chat messages
messageForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const msg = messageInput.value.trim();
  if (msg) {
    socket.emit('chatMessage', { text: msg, userId });
    messageInput.value = '';
  }
});

// Handle form submission for file uploads
fileForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const fileInput = document.getElementById('file-input');
  const file = fileInput.files[0];
  if (file) {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('userId', userId); // Include userId in form data
    try {
      const response = await fetch('/upload', {
        method: 'POST',
        body: formData
      });
      if (response.ok) {
        fileInput.value = '';
      } else {
        console.error('File upload failed');
      }
    } catch (error) {
      console.error('Error uploading file:', error);
    }
  }
});

// Display chat messages
socket.on('chatMessage', ({ text, userId: senderId }) => {
  appendMessage(text, senderId === userId);
});

// Display uploaded files
socket.on('file', ({ fileUrl, filename, userId: senderId }) => {
  appendFileMessage(fileUrl, filename, senderId === userId);
});

// Append text message to chat
function appendMessage(text, isSender) {
  const div = document.createElement('div');
  div.className = isSender ? 'message-sender' : 'message-receiver';
  div.textContent = text;
  messages.appendChild(div);
  messages.scrollTop = messages.scrollHeight;
}

// Append file message to chat
function appendFileMessage(fileUrl, filename, isSender) {
  const div = document.createElement('div');
  div.className = isSender ? 'message-sender' : 'message-receiver';
  div.innerHTML = `<div>File: <a href="${fileUrl}" target="_blank" download>${filename}</a></div>`;
  messages.appendChild(div);
  messages.scrollTop = messages.scrollHeight;
}