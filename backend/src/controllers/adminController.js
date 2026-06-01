const User = require('../models/User');
const Task = require('../models/Task');
const { successResponse, errorResponse, paginatedResponse } = require('../utils/response');

// GET /api/v1/admin/users
const getAllUsers = async (req, res, next) => {
  try {
    const { page = 1, limit = 20, role, search } = req.query;
    const filter = {};
    if (role) filter.role = role;
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
      ];
    }
    const skip = (page - 1) * limit;
    const [users, total] = await Promise.all([
      User.find(filter).sort({ createdAt: -1 }).skip(skip).limit(Number(limit)),
      User.countDocuments(filter),
    ]);
    return paginatedResponse(res, users, {
      total, page: Number(page), limit: Number(limit),
      totalPages: Math.ceil(total / limit),
    });
  } catch (error) {
    next(error);
  }
};

// PATCH /api/v1/admin/users/:id/role
const updateUserRole = async (req, res, next) => {
  try {
    const { role } = req.body;
    if (!['user', 'admin'].includes(role)) {
      return errorResponse(res, 'Role must be user or admin', 400);
    }
    if (req.params.id === req.user._id.toString()) {
      return errorResponse(res, 'You cannot change your own role', 400);
    }
    const user = await User.findByIdAndUpdate(
      req.params.id, { role }, { new: true }
    );
    if (!user) return errorResponse(res, 'User not found', 404);
    return successResponse(res, { user }, 'Role updated');
  } catch (error) {
    next(error);
  }
};

// PATCH /api/v1/admin/users/:id/status
const toggleUserStatus = async (req, res, next) => {
  try {
    if (req.params.id === req.user._id.toString()) {
      return errorResponse(res, 'You cannot deactivate your own account', 400);
    }
    const user = await User.findById(req.params.id);
    if (!user) return errorResponse(res, 'User not found', 404);
    user.isActive = !user.isActive;
    await user.save();
    return successResponse(res, { user }, `User ${user.isActive ? 'activated' : 'deactivated'}`);
  } catch (error) {
    next(error);
  }
};

// GET /api/v1/admin/stats
const getStats = async (req, res, next) => {
  try {
    const [totalUsers, totalTasks, tasksByStatus, tasksByPriority] = await Promise.all([
      User.countDocuments(),
      Task.countDocuments(),
      Task.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
      Task.aggregate([{ $group: { _id: '$priority', count: { $sum: 1 } } }]),
    ]);
    return successResponse(res, {
      totalUsers, totalTasks,
      tasksByStatus: Object.fromEntries(tasksByStatus.map((s) => [s._id, s.count])),
      tasksByPriority: Object.fromEntries(tasksByPriority.map((p) => [p._id, p.count])),
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getAllUsers, updateUserRole, toggleUserStatus, getStats };
