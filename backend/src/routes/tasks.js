const express = require('express');
const router = express.Router();
const {
  getTasks,
  getTaskById,
  createTask,
  updateTask,
  deleteTask,
} = require('../controllers/taskController');
const { authenticate } = require('../middleware/auth');
const {
  createTaskValidators,
  updateTaskValidators,
  taskQueryValidators,
} = require('../validators/taskValidators');
const { validate } = require('../middleware/validate');

// All routes require authentication
router.use(authenticate);

// GET /api/tasks
router.get('/', taskQueryValidators, validate, getTasks);

// GET /api/tasks/:id
router.get('/:id', getTaskById);

// POST /api/tasks
router.post('/', createTaskValidators, validate, createTask);

// PUT /api/tasks/:id
router.put('/:id', updateTaskValidators, validate, updateTask);

// DELETE /api/tasks/:id
router.delete('/:id', deleteTask);

module.exports = router;
