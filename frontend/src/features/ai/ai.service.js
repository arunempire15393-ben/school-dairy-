 import { api } from '../../services/api';

export async function improveMessage(text) {
  const res = await api.post('/ai/improve-message', { text });
  return res.data.draft;
}

export async function getChat() {
  const res = await api.get('/ai/chat');
  return res.data;
}

export async function sendChat(message, useWeb) {
  const res = await api.post('/ai/chat', { message, useWeb });
  return res.data; // { role, text, sources }
}

export async function clearChat() {
  await api.delete('/ai/chat');
}