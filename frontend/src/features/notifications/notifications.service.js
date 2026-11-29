import { api } from '../../services/api';

export async function getNotifications() {
  const res = await api.get('/notifications');
  return res.data;
}

export async function markRead(id) {
  await api.patch(`/notifications/${id}/read`);
}

export async function markAllRead() {
  await api.patch('/notifications/read-all');
}