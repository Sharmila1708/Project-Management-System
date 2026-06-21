const { prisma } = require('../config/database');
const logger = require('../config/logger');

// GET /api/tasks/:taskId/comments
const getComments = async (req, res, next) => {
  try {
    const { taskId } = req.params;
    const userId = req.user.id;

    // Verify user owns the task
    const task = await prisma.task.findFirst({ where: { id: taskId, userId } });
    if (!task) return res.status(404).json({ success: false, message: 'Task not found.' });

    const comments = await prisma.comment.findMany({
      where: { taskId },
      include: { user: { select: { id: true, fullName: true, email: true } } },
      orderBy: { createdAt: 'asc' },
    });

    res.status(200).json({ success: true, data: { comments } });
  } catch (error) {
    next(error);
  }
};

// POST /api/tasks/:taskId/comments
const createComment = async (req, res, next) => {
  try {
    const { taskId } = req.params;
    const { content } = req.body;
    const userId = req.user.id;

    const task = await prisma.task.findFirst({ where: { id: taskId, userId } });
    if (!task) return res.status(404).json({ success: false, message: 'Task not found.' });

    const comment = await prisma.comment.create({
      data: { content, taskId, userId },
      include: { user: { select: { id: true, fullName: true, email: true } } },
    });

    logger.info(`Comment created on task: ${taskId} by user: ${userId}`);
    res.status(201).json({ success: true, message: 'Comment added.', data: { comment } });
  } catch (error) {
    next(error);
  }
};

// PUT /api/comments/:id
const updateComment = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { content } = req.body;
    const userId = req.user.id;

    const existing = await prisma.comment.findFirst({ where: { id, userId } });
    if (!existing) return res.status(404).json({ success: false, message: 'Comment not found.' });

    const comment = await prisma.comment.update({
      where: { id },
      data: { content },
      include: { user: { select: { id: true, fullName: true, email: true } } },
    });

    res.status(200).json({ success: true, message: 'Comment updated.', data: { comment } });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/comments/:id
const deleteComment = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const existing = await prisma.comment.findFirst({ where: { id, userId } });
    if (!existing) return res.status(404).json({ success: false, message: 'Comment not found.' });

    await prisma.comment.delete({ where: { id } });
    logger.info(`Comment deleted: ${id} by user: ${userId}`);
    res.status(200).json({ success: true, message: 'Comment deleted.' });
  } catch (error) {
    next(error);
  }
};

module.exports = { getComments, createComment, updateComment, deleteComment };
