const router = require('express').Router();
const { requireLogin } = require('../../middleware/auth');

router.get('/me', requireLogin, (req, res) => {
     res.json({
    name: req.user.name,
    email: req.user.email,
    role: req.user.role,
    grade: req.user.grade,
  });
});

module.exports = router;