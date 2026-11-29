 const rateLimit = require('express-rate-limit');
const router = require('express').Router();
const { requireLogin } = require('../../middleware/auth');
const { allowRoles } = require('../../middleware/role');
const controller = require('./ai.controller');

const aiLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 15,
  message: { message: 'Too many AI requests. Wait a minute.' },
});

const everyone = allowRoles('student', 'parent', 'teacher');

router.use(requireLogin);
router.post('/improve-message', allowRoles('teacher'), aiLimiter, controller.improve);
router.post('/ask', everyone, aiLimiter, controller.ask);
router.get('/chat', everyone, controller.getChat);
router.post('/chat', everyone, aiLimiter, controller.sendChat);
router.delete('/chat', everyone, controller.clearChat);

module.exports = router;