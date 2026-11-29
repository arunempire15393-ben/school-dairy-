 require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const connectDB = require('./src/config/db');
const authRoutes = require('./src/modules/auth/auth.routes');
const homeworkRoutes = require('./src/modules/homework/homework.routes');
const messageRoutes = require('./src/modules/messages/messages.routes');
const aiRoutes = require('./src/modules/ai/ai.routes');
const notificationRoutes = require('./src/modules/notifications/notifications.routes');

const app = express();
app.set('trust proxy', 1);

app.use(helmet());
app.use(cors({ origin: process.env.CLIENT_URL }));
app.use(express.json({ limit: '100kb' }));

app.use(
  '/api',
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 500,
    message: { message: 'Too many requests. Try again later.' },
  })
);

app.get('/', (req, res) => {
  res.send('Server running');
});

app.use('/api/auth', authRoutes);
app.use('/api/homework', homeworkRoutes);
app.use('/api/messages', messageRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/notifications', notificationRoutes);

app.use((req, res) => {
  res.status(404).json({ message: 'Not found.' });
});

app.use((err, req, res, next) => {
  console.log('Server error:', err.message);
  res.status(500).json({ message: 'Something went wrong. Try again.' });
});

const PORT = process.env.PORT || 5000;

connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
});