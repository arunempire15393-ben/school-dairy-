const homeworkService = require('../homework/homework.service');

function day(date) {
  return new Date(date).toISOString().slice(0, 10);
}

async function buildContext(user) {
  if (user.role === 'student' || user.role === 'teacher') {
    const items = await homeworkService.listHomework(user);
    if (items.length === 0) return 'No homework found.';
    return items
      .slice(0, 30)
      .map((h) => {
        const status = h.status ? `, status ${h.status}` : '';
        return `- ${h.subject}: ${h.title}, grade ${h.grade}, due ${day(h.dueDate)}${status}`;
      })
      .join('\n');
  }

  if (user.role === 'parent') {
    const children = await homeworkService.listForParent(user);
    if (children.length === 0) return 'No children are linked to this account.';
    return children
      .map((c) => {
        const lines = c.homework
          .slice(0, 30)
          .map((h) => `  - ${h.subject}: ${h.title}, due ${day(h.dueDate)}, status ${h.status}`);
        return `Child: ${c.name} (grade ${c.grade})\n${lines.join('\n') || '  No homework.'}`;
      })
      .join('\n');
  }

  return 'No data.';
}

module.exports = { buildContext };