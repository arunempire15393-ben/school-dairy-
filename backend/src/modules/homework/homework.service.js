 const Homework = require('./homework.model');
const HomeworkStatus = require('./status.model');
const User = require('../auth/user.model');
const notificationService = require('../notifications/notifications.service');

async function createHomework(teacher, data) {
  const homework = await Homework.create({ ...data, createdBy: teacher._id });

  try {
    const students = await User.find({ role: 'student', grade: homework.grade })
      .select('_id')
      .lean();
    const parents = await User.find({
      role: 'parent',
      linkedStudentIds: { $in: students.map((s) => s._id) },
    })
      .select('_id')
      .lean();

    await notificationService.createMany(
      [...students, ...parents].map((u) => u._id),
      {
        type: 'homework',
        title: `New homework: ${homework.subject}`,
        body: homework.title,
        link: '/homework',
      }
    );
  } catch (error) {
    console.log('Notification error:', error.message);
  }

  return homework;
}

// adds "completedCount" and "totalStudents" to each homework (2 queries, not one per row)
async function addCounts(items) {
  if (items.length === 0) return items;

  const grades = [...new Set(items.map((h) => h.grade))];
  const students = await User.find({ role: 'student', grade: { $in: grades } })
    .select('grade')
    .lean();
  const gradeOf = new Map(students.map((s) => [String(s._id), s.grade]));

  const done = await HomeworkStatus.find({
    homeworkId: { $in: items.map((h) => h._id) },
  }).lean();

  return items.map((h) => ({
    ...h,
    totalStudents: students.filter((s) => s.grade === h.grade).length,
    completedCount: done.filter(
      (d) => String(d.homeworkId) === String(h._id) && gradeOf.get(String(d.studentId)) === h.grade
    ).length,
  }));
}

async function listHomework(user) {
  if (user.role === 'teacher') {
    const items = await Homework.find({ createdBy: user._id }).sort({ dueDate: 1 }).lean();
    return addCounts(items);
  }

  if (user.role === 'student') {
    if (!user.grade) return [];
    const items = await Homework.find({ grade: user.grade }).sort({ dueDate: 1 }).lean();
    const done = await HomeworkStatus.find({
      studentId: user._id,
      homeworkId: { $in: items.map((h) => h._id) },
    }).lean();
    const doneIds = new Set(done.map((d) => String(d.homeworkId)));

    return items.map((h) => ({
      ...h,
      status: doneIds.has(String(h._id)) ? 'completed' : 'pending',
    }));
  }

  return [];
}

async function getProgress(teacher, homeworkId) {
  // a teacher can only see homework they created
  const homework = await Homework.findOne({ _id: homeworkId, createdBy: teacher._id });
  if (!homework) return null;

  const students = await User.find({ role: 'student', grade: homework.grade })
    .select('name')
    .sort({ name: 1 })
    .lean();
  const done = await HomeworkStatus.find({ homeworkId }).lean();
  const doneMap = new Map(done.map((d) => [String(d.studentId), d.completedAt]));

  return students.map((s) => ({
    studentId: s._id,
    name: s.name,
    status: doneMap.has(String(s._id)) ? 'completed' : 'pending',
    completedAt: doneMap.get(String(s._id)) || null,
  }));
}

async function markDone(student, homeworkId) {
  const homework = await Homework.findOne({ _id: homeworkId, grade: student.grade });
  if (!homework) return null;

  await HomeworkStatus.findOneAndUpdate(
    { homeworkId, studentId: student._id },
    { homeworkId, studentId: student._id, completedAt: new Date() },
    { upsert: true }
  );
  return { ...homework.toObject(), status: 'completed' };
}

async function markPending(student, homeworkId) {
  await HomeworkStatus.deleteOne({ homeworkId, studentId: student._id });
  const homework = await Homework.findOne({ _id: homeworkId, grade: student.grade });
  if (!homework) return null;
  return { ...homework.toObject(), status: 'pending' };
}

async function listForParent(parent) {
  const children = await User.find({
    _id: { $in: parent.linkedStudentIds || [] },
    role: 'student',
  })
    .select('name grade')
    .lean();

  const grades = [...new Set(children.map((c) => c.grade).filter(Boolean))];
  const homework = await Homework.find({ grade: { $in: grades } })
    .sort({ dueDate: 1 })
    .lean();

  const done = await HomeworkStatus.find({
    studentId: { $in: children.map((c) => c._id) },
    homeworkId: { $in: homework.map((h) => h._id) },
  }).lean();
  const doneSet = new Set(done.map((d) => `${d.studentId}_${d.homeworkId}`));

  return children.map((c) => ({
    studentId: c._id,
    name: c.name,
    grade: c.grade,
    homework: homework
      .filter((h) => h.grade === c.grade)
      .map((h) => ({
        _id: h._id,
        title: h.title,
        subject: h.subject,
        dueDate: h.dueDate,
        status: doneSet.has(`${c._id}_${h._id}`) ? 'completed' : 'pending',
      })),
  }));
}

module.exports = {
  createHomework,
  listHomework,
  getProgress,
  markDone,
  markPending,
  listForParent,
};