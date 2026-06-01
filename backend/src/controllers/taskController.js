const Task = require('../models/Task');
const { successResponse, errorResponse, paginatedResponse } = require('../utils/response');
const logger = require('../utils/logger');

// GET /api/v1/tasks
const getTasks = async (req, res, next) => {
  try {
    const {
      page = 1, limit = 10, status, priority,
      sortBy = 'createdAt', order = 'desc', search,
    } = req.query;

    const filter = {};

    // Admin can see all tasks; users see only their own
    if (req.user.role !== 'admin') {
      filter.owner = req.user._id;
    }

    if (status) filter.status = status;
    if (priority) filter.priority = priority;
    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
      ];
    }

    const skip = (page - 1) * limit;
    const sortOrder = order === 'asc' ? 1 : -1;

    const [tasks, total] = await Promise.all([
      Task.find(filter)
        .populate('owner', 'name email')
        .populate('assignedTo', 'name email')
        .sort({ [sortBy]: sortOrder })
        .skip(skip)
        .limit(Number(limit)),
      Task.countDocuments(filter),
    ]);

    return paginatedResponse(res, tasks, {
      total,
      page: Number(page),
      limit: Number(limit),
      totalPages: Math.ceil(total / limit),
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/v1/tasks/:id
const getTask = async (req, res, next) => {
  try {
    const filter = { _id: req.params.id };
    if (req.user.role !== 'admin') filter.owner = req.user._id;

    const task = await Task.findOne(filter)
      .populate('owner', 'name email')
      .populate('assignedTo', 'name email');

    if (!task) return errorResponse(res, 'Task not found.', 404);

    return successResponse(res, { task });
  } catch (error) {
    next(error);
  }
};

// POST /api/v1/tasks
const createTask = async (req, res, next) => {
  try {
    const task = await Task.create({ ...req.body, owner: req.user._id });
    await task.populate('owner', 'name email');

    logger.info(`Task created: ${task._id} by user ${req.user._id}`);
    return successResponse(res, { task }, 'Task created successfully', 201);
  } catch (error) {
    next(error);
  }
};

// PUT /api/v1/tasks/:id
const updateTask = async (req, res, next) => {
  try {
    const filter = { _id: req.params.id };
    if (req.user.role !== 'admin') filter.owner = req.user._id;

    const task = await Task.findOneAndUpdate(
      filter,
      { $set: req.body },
      { new: true, runValidators: true }
    ).populate('owner', 'name email').populate('assignedTo', 'name email');

    if (!task) return errorResponse(res, 'Task not found or access denied.', 404);

    return successResponse(res, { task }, 'Task updated successfully');
  } catch (error) {
    next(error);
  }
};

// DELETE /api/v1/tasks/:id
const deleteTask = async (req, res, next) => {
  try {
    const filter = { _id: req.params.id };
    if (req.user.role !== 'admin') filter.owner = req.user._id;

    const task = await Task.findOneAndDelete(filter);
    if (!task) return errorResponse(res, 'Task not found or access denied.', 404);

    logger.info(`Task deleted: ${req.params.id} by user ${req.user._id}`);
    return successResponse(res, null, 'Task deleted successfully');
  } catch (error) {
    next(error);
  }
};

module.exports = { getTasks, getTask, createTask, updateTask, deleteTask };
