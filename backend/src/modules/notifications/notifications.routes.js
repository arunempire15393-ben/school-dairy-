const router = require('express').Router();
const { requireLogin } = require('../../middleware/auth');
const controller = require('./notifications.controller');

router.use(requireLogin);
router.get('/', controller.list);
router.patch('/read-all', controller.readAll);
router.patch('/:id/read', controller.read);

module.exports = router;

