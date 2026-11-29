const router = require('express').Router();
const { requireLogin } = require('../../middleware/auth');
const { allowRoles } = require('../../middleware/role');
const controller = require('./messages.controller');

router.use(requireLogin);
router.get('/', allowRoles('teacher', 'parent'), controller.list);
router.post('/', allowRoles('teacher'), controller.send);

module.exports = router;