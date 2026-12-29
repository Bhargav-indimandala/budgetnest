const express = require('express');
const router = express.Router();
const { getNotifications, markAsRead, markAllAsRead, clearAll } = require('../controllers/notificationController');
const { protect } = require('../middleware/auth');
const { validate, objectIdRule } = require('../middleware/validate');

router.use(protect);

router.get('/', getNotifications);
router.put('/read-all', markAllAsRead);
router.delete('/clear-all', clearAll);
router.put('/:id/read', objectIdRule, validate, markAsRead);

module.exports = router;
