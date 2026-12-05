 const dns = require('dns');
dns.setServers(['8.8.8.8', '1.1.1.1']);

require('dotenv').config();
const mongoose = require('mongoose');
const { auth } = require('./src/config/firebase');
const User = require('./src/modules/auth/user.model');

async function ensureFirebaseUser(email, password) {
  try {
    const existing = await auth.getUserByEmail(email);
    await auth.updateUser(existing.uid, { password });
    return existing;
  } catch (error) {
    if (error.code === 'auth/user-not-found') {
      return await auth.createUser({ email, password });
    }
    throw error;
  }
}

async function saveUser({ email, password, name, role, grade, linkedStudentIds }) {
  const fb = await ensureFirebaseUser(email, password);
  const user = await User.findOneAndUpdate(
    { email },
    { firebaseUid: fb.uid, name, email, role, grade, linkedStudentIds },
    { upsert: true, returnDocument: 'after' }
  );
  console.log(`${role} saved: ${email}`);
  return user;
}

async function run() {
  await mongoose.connect(process.env.MONGODB_URI);

  await saveUser({
    email: 'teacher@school.com', password: 'Teacher123',
    name: 'Ms. Taylor', role: 'teacher',
  });

  const alex = await saveUser({
    email: 'alex@school.com', password: 'Student123',
    name: 'Alex', role: 'student', grade: '8',
  });
    await saveUser({
    email: 'sam@school.com', password: 'Student123',
    name: 'Sam', role: 'student', grade: '8',
  });

  await saveUser({
    email: 'parent@school.com', password: 'Parent123',
    name: 'Mrs. Rao', role: 'parent',
    linkedStudentIds: [alex._id],
  });

  process.exit(0);
}

run().catch((error) => {
  console.log('Seed failed:', error.message);
  process.exit(1);
});