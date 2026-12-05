import { api } from '../../services/api';

export async function getHomework() {
  const res = await api.get('/homework');
  return res.data;
}

export async function createHomework(data) {
  const res = await api.post('/homework', data);
  return res.data;
}
export async function setHomeworkStatus(id, status) {
  const res = await api.patch(`/homework/${id}/status`, { status });
  return res.data;
}
export async function getChildrenHomework() {
  const res = await api.get('/homework/children');
  return res.data;
}
export async function getProgress(id) {
  const res = await api.get(`/homework/${id}/progress`);
  return res.data;
}