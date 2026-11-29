const router = require('express').Router();
const { requireLogin } = require('../../middleware/auth');
const { allowRoles } = require('../../middleware/role');
const controller = require('./homework.controller');

router.use(requireLogin);
router.get('/', controller.list);
router.post('/', allowRoles('teacher'), controller.create);
router.patch('/:id/status', allowRoles('student'), controller.setStatus);
router.get('/children', allowRoles('parent'), controller.children);
module.exports = router;
