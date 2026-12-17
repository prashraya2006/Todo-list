const mongoose = require("mongoose");
const Task = require("../models/Task");

// @desc    Create a new task
// @route   POST /api/tasks
const createTask = async (req, res, next) => {
  try {
    const { title, description, isCompleted, dueDate } = req.body;

    // Validate required title
    if (!title || typeof title !== "string" || title.trim().length === 0) {
      return res.status(400).json({
        success: false,
        message: "Validation failed: 'title' is required and must be a non-empty string.",
      });
    }

    if (title.trim().length > 100) {
      return res.status(400).json({
        success: false,
        message: "Validation failed: 'title' cannot exceed 100 characters.",
      });
    }

    const newTask = await Task.create({
      title: title.trim(),
      description,
      isCompleted: typeof isCompleted === "boolean" ? isCompleted : false,
      dueDate: dueDate || null,
    });

    return res.status(201).json(newTask);
  } catch (error) {
    next(error);
  }
};

// @desc    Get all tasks (with optional ?completed=true|false filtering)
// @route   GET /api/tasks
const getAllTasks = async (req, res, next) => {
  try {
    const filter = {};

    if (req.query.completed !== undefined) {
      if (req.query.completed === "true") {
        filter.isCompleted = true;
      } else if (req.query.completed === "false") {
        filter.isCompleted = false;
      } else {
        return res.status(400).json({
          success: false,
          message: "Invalid query parameter: 'completed' must be 'true' or 'false'.",
        });
      }
    }

    const tasks = await Task.find(filter).sort({ createdAt: -1 });
    return res.status(200).json(tasks);
  } catch (error) {
    next(error);
  }
};

// @desc    Get single task by ID
// @route   GET /api/tasks/:id
const getTaskById = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(404).json({
        success: false,
        message: `Task not found with id: ${id}`,
      });
    }

    const task = await Task.findById(id);
    if (!task) {
      return res.status(404).json({
        success: false,
        message: `Task not found with id: ${id}`,
      });
    }

    return res.status(200).json(task);
  } catch (error) {
    next(error);
  }
};

// @desc    Update task by ID
// @route   PUT /api/tasks/:id or PATCH /api/tasks/:id
const updateTask = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(404).json({
        success: false,
        message: `Task not found with id: ${id}`,
      });
    }

    const { title, description, isCompleted, dueDate } = req.body;
    const updates = {};

    if (title !== undefined) {
      if (typeof title !== "string" || title.trim().length === 0) {
        return res.status(400).json({
          success: false,
          message: "Validation failed: 'title' cannot be empty.",
        });
      }
      if (title.trim().length > 100) {
        return res.status(400).json({
          success: false,
          message: "Validation failed: 'title' cannot exceed 100 characters.",
        });
      }
      updates.title = title.trim();
    }

    if (description !== undefined) updates.description = description;
    if (isCompleted !== undefined) {
      if (typeof isCompleted !== "boolean") {
        return res.status(400).json({
          success: false,
          message: "Validation failed: 'isCompleted' must be a boolean.",
        });
      }
      updates.isCompleted = isCompleted;
    }
    if (dueDate !== undefined) updates.dueDate = dueDate;

    const updatedTask = await Task.findByIdAndUpdate(id, updates, {
      new: true,
      runValidators: true,
    });

    if (!updatedTask) {
      return res.status(404).json({
        success: false,
        message: `Task not found with id: ${id}`,
      });
    }

    return res.status(200).json(updatedTask);
  } catch (error) {
    next(error);
  }
};

// @desc    Delete task by ID
// @route   DELETE /api/tasks/:id
const deleteTask = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(404).json({
        success: false,
        message: `Task not found with id: ${id}`,
      });
    }

    const deletedTask = await Task.findByIdAndDelete(id);
    if (!deletedTask) {
      return res.status(404).json({
        success: false,
        message: `Task not found with id: ${id}`,
      });
    }

    return res.status(200).json({
      success: true,
      message: "Task deleted successfully",
      id,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createTask,
  getAllTasks,
  getTaskById,
  updateTask,
  deleteTask,
};