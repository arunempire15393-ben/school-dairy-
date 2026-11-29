 const Message = require('./message.model');
const User = require('../auth/user.model');
const notificationService = require('../notifications/notifications.service');

async function sendMessage(teacher, { grade, body }) {
  const students = await User.find({ role: 'student', grade }).select('_id').lean();
  const parents = await User.find({
    role: 'parent',
    linkedStudentIds: { $in: students.map((s) => s._id) },
  })
    .select('_id')
    .lean();

  if (parents.length === 0) return null;

  const message = await Message.create({
    createdBy: teacher._id,
    grade,
    body,
    recipientParentIds: parents.map((p) => p._id),
  });

  try {
    await notificationService.createMany(
      parents.map((p) => p._id),
      {
        type: 'message',
        title: `New message from ${teacher.name}`,
        body: body.slice(0, 80),
        link: '/messages',
      }
    );
  } catch (error) {
    console.log('Notification error:', error.message);
  }

  return message;
}

async function listMessages(user) {
  if (user.role === 'teacher') {
    const items = await Message.find({ createdBy: user._id }).sort({ createdAt: -1 }).lean();
    return items.map((m) => ({
      _id: m._id,
      grade: m.grade,
      body: m.body,
      createdAt: m.createdAt,
      recipientCount: m.recipientParentIds.length,
    }));
  }

  if (user.role === 'parent') {
    const items = await Message.find({ recipientParentIds: user._id })
      .sort({ createdAt: -1 })
      .populate('createdBy', 'name')
      .lean();
    return items.map((m) => ({
      _id: m._id,
      grade: m.grade,
      body: m.body,
      createdAt: m.createdAt,
      from: m.createdBy ? m.createdBy.name : 'Teacher',
    }));
  }

  return [];
}

module.exports = { sendMessage, listMessages };