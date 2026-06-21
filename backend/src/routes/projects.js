const express = require('express');
const router = express.Router();
const {
  getProjects,
  getProjectById,
  createProject,
  updateProject,
  deleteProject,
} = require('../controllers/projectController');
const { authenticate } = require('../middleware/auth');
const {
  createProjectValidators,
  updateProjectValidators,
  projectQueryValidators,
} = require('../validators/projectValidators');
const { validate } = require('../middleware/validate');

// All routes require authentication
router.use(authenticate);

// GET /api/projects
router.get('/', projectQueryValidators, validate, getProjects);

// GET /api/projects/:id
router.get('/:id', getProjectById);

// POST /api/projects
router.post('/', createProjectValidators, validate, createProject);

// PUT /api/projects/:id
router.put('/:id', updateProjectValidators, validate, updateProject);

// DELETE /api/projects/:id
router.delete('/:id', deleteProject);

module.exports = router;
