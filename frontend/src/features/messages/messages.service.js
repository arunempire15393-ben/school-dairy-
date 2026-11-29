import { api } from '../../services/api';

export async function getMessages() {
  const res = await api.get('/messages');
  return res.data;
}

export async function sendMessage(data) {
  const res = await api.post('/messages', data);
  return res.data;
}