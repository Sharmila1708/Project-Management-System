const { body, query } = require('express-validator');

const createTaskValidators = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Task name is required.')
    .isLength({ min: 1, max: 200 })
    .withMessage('Task name must be between 1 and 200 characters.'),

  body('description')
    .optional({ nullable: true })
    .trim()
    .isLength({ max: 2000 })
    .withMessage('Description cannot exceed 2000 characters.'),

  body('priority')
    .optional()
    .isIn(['LOW', 'MEDIUM', 'HIGH'])
    .withMessage('Priority must be one of: LOW, MEDIUM, HIGH.'),

  body('status')
    .optional()
    .isIn(['PENDING', 'IN_PROGRESS', 'COMPLETED'])
    .withMessage('Status must be one of: PENDING, IN_PROGRESS, COMPLETED.'),

  body('dueDate')
    .optional({ nullable: true })
    .isISO8601()
    .withMessage('Due date must be a valid ISO 8601 date.')
    .toDate(),

  body('projectId')
    .notEmpty()
    .withMessage('Project ID is required.')
    .isString()
    .withMessage('Project ID must be a string.'),
];

const updateTaskValidators = [
  body('name')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Task name cannot be empty.')
    .isLength({ min: 1, max: 200 })
    .withMessage('Task name must be between 1 and 200 characters.'),

  body('description')
    .optional({ nullable: true })
    .trim()
    .isLength({ max: 2000 })
    .withMessage('Description cannot exceed 2000 characters.'),

  body('priority')
    .optional()
    .isIn(['LOW', 'MEDIUM', 'HIGH'])
    .withMessage('Priority must be one of: LOW, MEDIUM, HIGH.'),

  body('status')
    .optional()
    .isIn(['PENDING', 'IN_PROGRESS', 'COMPLETED'])
    .withMessage('Status must be one of: PENDING, IN_PROGRESS, COMPLETED.'),

  body('dueDate')
    .optional({ nullable: true })
    .isISO8601()
    .withMessage('Due date must be a valid ISO 8601 date.')
    .toDate(),
];

const taskQueryValidators = [
  query('status')
    .optional()
    .isIn(['PENDING', 'IN_PROGRESS', 'COMPLETED'])
    .withMessage('Status filter must be one of: PENDING, IN_PROGRESS, COMPLETED.'),

  query('priority')
    .optional()
    .isIn(['LOW', 'MEDIUM', 'HIGH'])
    .withMessage('Priority filter must be one of: LOW, MEDIUM, HIGH.'),

  query('search')
    .optional()
    .trim()
    .isLength({ max: 200 })
    .withMessage('Search query too long.'),

  query('projectId')
    .optional()
    .isString()
    .withMessage('Project ID must be a string.'),

  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page must be a positive integer.'),

  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be between 1 and 100.'),
];

module.exports = { createTaskValidators, updateTaskValidators, taskQueryValidators };
