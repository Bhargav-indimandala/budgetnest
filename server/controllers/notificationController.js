const Notification = require('../models/Notification');

// @desc    Get all notifications for the user (most recent first)
// @route   GET /api/notifications
exports.getNotifications = async (req, res, next) => {
  try {
    const notifications = await Notification.find({ userId: req.user._id })
      .sort('-createdAt')
      .limit(50);
    const unreadCount = await Notification.countDocuments({ userId: req.user._id, isRead: false });
    res.json({ success: true, notifications, unreadCount });
  } catch (error) {
    next(error);
  }
};

// @desc    Mark a single notification as read
// @route   PUT /api/notifications/:id/read
exports.markAsRead = async (req, res, next) => {
  try {
    const notification = await Notification.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      { isRead: true },
      { new: true }
    );
    if (!notification) {
      return res.status(404).json({ success: false, message: 'Notification not found' });
    }
    res.json({ success: true, notification });
  } catch (error) {
    next(error);
  }
};

// @desc    Mark all notifications as read
// @route   PUT /api/notifications/read-all
exports.markAllAsRead = async (req, res, next) => {
  try {
    await Notification.updateMany(
      { userId: req.user._id, isRead: false },
      { isRead: true }
    );
    res.json({ success: true, message: 'All notifications marked as read' });
  } catch (error) {
    next(error);
  }
};

// @desc    Permanently delete all of the user's notifications
// @route   DELETE /api/notifications/clear-all
exports.clearAll = async (req, res, next) => {
  try {
    const result = await Notification.deleteMany({ userId: req.user._id });
    res.json({ success: true, message: `${result.deletedCount} notifications cleared` });
  } catch (error) {
    next(error);
  }
};

// @desc    Internal helper — creates a notification for a user. Used by
//          cron jobs and controllers across the app (budget alerts,
//          recurring expenses, daily reminders, planned-expense checks).
exports.createNotification = async (userId, type, title, message, relatedId = null) => {
  try {
    await Notification.create({ userId, type, title, message, relatedId });
  } catch (error) {
    console.error('Failed to create notification:', error.message);
  }
};
