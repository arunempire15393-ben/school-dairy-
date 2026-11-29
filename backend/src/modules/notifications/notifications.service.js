const Notification = require('./notification.model');

async function createMany(userIds, { type, title, body, link }) {
  if (!userIds || userIds.length === 0) return;
  await Notification.insertMany(
    userIds.map((userId) => ({ userId, type, title, body, link }))
  );
}

async function listForUser(user) {
  const [items, unread] = await Promise.all([
    Notification.find({ userId: user._id }).sort({ createdAt: -1 }).limit(20).lean(),
    Notification.countDocuments({ userId: user._id, read: false }),
  ]);
  return { items, unread };
}

async function markRead(user, id) {
  return Notification.findOneAndUpdate(
    { _id: id, userId: user._id },
    { read: true },
    { returnDocument: 'after' }
  );
}

async function markAllRead(user) {
  await Notification.updateMany({ userId: user._id, read: false }, { read: true });
}

module.exports = { createMany, listForUser, markRead, markAllRead };