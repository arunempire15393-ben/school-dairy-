const { z } = require('zod');
const service = require('./messages.service');

const sendSchema = z.object({
  grade: z.string().trim().min(1).max(10),
  body: z.string().trim().min(1).max(1000),
});

async function send(req, res) {
  const result = sendSchema.safeParse(req.body);
  if (!result.success) {
    return res.status(400).json({ message: 'Write a message (max 1000 characters).' });
  }
  const message = await service.sendMessage(req.user, result.data);
  if (!message) {
    return res.status(400).json({ message: 'No linked parents found for this grade.' });
  }
  res.status(201).json({ recipientCount: message.recipientParentIds.length });
}

async function list(req, res) {
  const items = await service.listMessages(req.user);
  res.json(items);
}

module.exports = { send, list };