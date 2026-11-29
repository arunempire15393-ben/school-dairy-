const mongoose = require('mongoose');
const service = require('./notifications.service');

async function list(req, res) {
  res.json(await service.listForUser(req.user));
}

async function read(req, res) {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: 'Invalid id.' });
  }
  const item = await service.markRead(req.user, req.params.id);
  if (!item) return res.status(404).json({ message: 'Notification not found.' });
  res.json({ ok: true });
}

async function readAll(req, res) {
  await service.markAllRead(req.user);
  res.json({ ok: true });
}

module.exports = { list, read, readAll };