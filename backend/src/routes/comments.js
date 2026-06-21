const express = require('express');
const router = express.Router();
const { getComments, createComment, updateComment, deleteComment } = require('../controllers/commentController');
const { authenticate } = require('../middleware/auth');
const { body } = require('express-validator');
const { validate } = require('../middleware/validate');

router.use(authenticate);

const commentValidators = [
  body('content').trim().notEmpty().withMessage('Comment content is required.').isLength({ max: 1000 }).withMessage('Comment cannot exceed 1000 characters.'),
];

// Task comments
router.get('/tasks/:taskId/comments', getComments);
router.post('/tasks/:taskId/comments', commentValidators, validate, createComment);

// Individual comment actions
router.put('/comments/:id', commentValidators, validate, updateComment);
router.delete('/comments/:id', deleteComment);

module.exports = router;
