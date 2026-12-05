 const mongoose = require('mongoose');
const { z } = require('zod');
const service = require('./homework.service');

const homeworkSchema = z.object({
  title: z.string().trim().min(1).max(100),
  subject: z.string().trim().min(1).max(50),
  grade: z.string().trim().min(1).max(10),
  dueDate: z.coerce.date(),
});

async function create(req, res) {
  const result = homeworkSchema.safeParse(req.body);
  if (!result.success) {
    return res.status(400).json({ message: 'Please fill all fields correctly.' });
  }
  const homework = await service.createHomework(req.user, result.data);
  res.status(201).json(homework);
}

async function list(req, res) {
  res.json(await service.listHomework(req.user));
}

async function setStatus(req, res) {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) {
    return res.status(400).json({ message: 'Invalid homework id.' });
  }
  const done = req.body.status === 'completed';
  const result = done
    ? await service.markDone(req.user, id)
    : await service.markPending(req.user, id);
  if (!result) return res.status(404).json({ message: 'Homework not found.' });
  res.json(result);
}

async function progress(req, res) {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) {
    return res.status(400).json({ message: 'Invalid homework id.' });
  }
  const result = await service.getProgress(req.user, id);
  if (!result) return res.status(404).json({ message: 'Homework not found.' });
  res.json(result);
}

async function children(req, res) {
  res.json(await service.listForParent(req.user));
}

module.exports = { create, list, setStatus, progress, children };