const express = require("express");
const mongoose = require("mongoose");
const fs = require("fs");
const path = require("path");
const Task = require("../models/Task");
const protect = require("../middleware/auth");

const router = express.Router();
router.use(protect); // every task route needs a valid JWT

const PRIORITY_ORDER = { high: 0, medium: 1, low: 2 };

const validateId = (req, res, next) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return res.status(400).json({ message: "Invalid task id" });
  }
  next();
};

// An image value must be empty or a path created by our own upload route
const validateImage = (req, res, next) => {
  const { image } = req.body;
  if (image !== undefined && image !== "" && !(typeof image === "string" && image.startsWith("/uploads/"))) {
    return res.status(400).json({ message: "Invalid image path" });
  }
  next();
};

// Remove an uploaded file from disk (ignore errors if it is already gone)
const removeFile = (imagePath) => {
  if (!imagePath) return;
  const file = path.join(__dirname, "..", "uploads", path.basename(imagePath));
  fs.unlink(file, () => {});
};

// Escape characters that have special meaning in regular expressions
const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// GET /api/tasks?status=active|completed&priority=low|medium|high&search=word&sort=newest|due|priority
router.get("/", async (req, res) => {
  try {
    const { status, priority, search, sort } = req.query;
    const filter = { user: req.user._id };

    if (status === "active") filter.completed = false;
    if (status === "completed") filter.completed = true;
    if (Object.keys(PRIORITY_ORDER).includes(priority)) filter.priority = priority;

    if (search && search.trim()) {
      const pattern = new RegExp(escapeRegex(search.trim()), "i");
      filter.$or = [{ title: pattern }, { description: pattern }];
    }

    let tasks = await Task.find(filter).sort({ createdAt: -1 });

    if (sort === "due") {
      // Earliest due date first; tasks with no due date go last
      tasks = tasks.sort((a, b) => {
        if (!a.dueDate && !b.dueDate) return 0;
        if (!a.dueDate) return 1;
        if (!b.dueDate) return -1;
        return a.dueDate - b.dueDate;
      });
    } else if (sort === "priority") {
      tasks = tasks.sort((a, b) => PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority]);
    }

    res.json(tasks);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// POST /api/tasks
router.post("/", validateImage, async (req, res) => {
  try {
    const { title, description, image, priority, dueDate } = req.body;
    const task = await Task.create({
      user: req.user._id,
      title,
      description,
      image,
      priority,
      dueDate: dueDate || null,
    });
    res.status(201).json(task);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// PUT /api/tasks/:id : update only the fields that were sent
router.put("/:id", validateId, validateImage, async (req, res) => {
  try {
    const updates = {};
    ["title", "description", "completed", "image", "priority"].forEach((field) => {
      if (req.body[field] !== undefined) updates[field] = req.body[field];
    });
    if (req.body.dueDate !== undefined) updates.dueDate = req.body.dueDate || null;

    const task = await Task.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      updates,
      { new: true, runValidators: true }
    );
    if (!task) return res.status(404).json({ message: "Task not found" });
    res.json(task);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// DELETE /api/tasks/:id : also deletes the task's image file
router.delete("/:id", validateId, async (req, res) => {
  try {
    const task = await Task.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!task) return res.status(404).json({ message: "Task not found" });
    removeFile(task.image);
    res.json({ message: "Task deleted", id: task._id });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;