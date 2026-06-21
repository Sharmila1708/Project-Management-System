const { prisma } = require('../config/database');
const logger = require('../config/logger');
const { createNotification } = require('./notificationController');

// GET /api/tasks
const getTasks = async (req, res, next) => {
  try {
    const { status, priority, search, projectId, page = 1, limit = 20 } = req.query;
    const userId = req.user.id;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    // If projectId is provided, verify user owns the project
    if (projectId) {
      const project = await prisma.project.findFirst({ where: { id: projectId, userId } });
      if (!project) {
        return res.status(404).json({ success: false, message: 'Project not found.' });
      }
    }

    const where = {
      userId,
      ...(status && { status }),
      ...(priority && { priority }),
      ...(projectId && { projectId }),
      ...(search && {
        name: { contains: search, mode: 'insensitive' },
      }),
    };

    const [tasks, total] = await Promise.all([
      prisma.task.findMany({
        where,
        include: {
          project: { select: { id: true, name: true } },
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: parseInt(limit),
      }),
      prisma.task.count({ where }),
    ]);

    res.status(200).json({
      success: true,
      data: {
        tasks,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          totalPages: Math.ceil(total / parseInt(limit)),
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/tasks/:id
const getTaskById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const task = await prisma.task.findFirst({
      where: { id, userId },
      include: { project: { select: { id: true, name: true, status: true } } },
    });

    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found.' });
    }

    res.status(200).json({ success: true, data: { task } });
  } catch (error) {
    next(error);
  }
};

// POST /api/tasks
const createTask = async (req, res, next) => {
  try {
    const { name, description, priority, status, dueDate, projectId } = req.body;
    const userId = req.user.id;

    // Verify user owns the project
    const project = await prisma.project.findFirst({ where: { id: projectId, userId } });
    if (!project) {
      return res.status(404).json({ success: false, message: 'Project not found.' });
    }

    const task = await prisma.task.create({
      data: {
        name,
        description: description || null,
        priority: priority || 'MEDIUM',
        status: status || 'PENDING',
        dueDate: dueDate || null,
        projectId,
        userId,
      },
      include: { project: { select: { id: true, name: true } } },
    });

    logger.info(`Task created: ${task.id} in project: ${projectId} by user: ${userId}`);
    await createNotification({ userId, title: 'Task Created', message: `Task "${task.name}" was added to "${project.name}".`, type: 'SUCCESS' });

    res.status(201).json({
      success: true,
      message: 'Task created successfully.',
      data: { task },
    });
  } catch (error) {
    next(error);
  }
};

// PUT /api/tasks/:id
const updateTask = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const existing = await prisma.task.findFirst({ where: { id, userId } });
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Task not found.' });
    }

    const { name, description, priority, status, dueDate } = req.body;

    const updateData = {};
    if (name !== undefined) updateData.name = name;
    if (description !== undefined) updateData.description = description;
    if (priority !== undefined) updateData.priority = priority;
    if (status !== undefined) updateData.status = status;
    if (dueDate !== undefined) updateData.dueDate = dueDate;

    const task = await prisma.task.update({
      where: { id },
      data: updateData,
      include: { project: { select: { id: true, name: true } } },
    });

    logger.info(`Task updated: ${id} by user: ${userId}`);
    if (updateData.status === 'COMPLETED') {
      await createNotification({ userId, title: 'Task Completed! 🎉', message: `You completed "${task.name}". Great work!`, type: 'SUCCESS' });
    } else {
      await createNotification({ userId, title: 'Task Updated', message: `Task "${task.name}" was updated.`, type: 'INFO' });
    }

    res.status(200).json({
      success: true,
      message: 'Task updated successfully.',
      data: { task },
    });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/tasks/:id
const deleteTask = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const existing = await prisma.task.findFirst({ where: { id, userId } });
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Task not found.' });
    }

    await prisma.task.delete({ where: { id } });

    logger.info(`Task deleted: ${id} by user: ${userId}`);
    await createNotification({ userId, title: 'Task Deleted', message: `Task "${existing.name}" was deleted.`, type: 'WARNING' });

    res.status(200).json({ success: true, message: 'Task deleted successfully.' });
  } catch (error) {
    next(error);
  }
};

module.exports = { getTasks, getTaskById, createTask, updateTask, deleteTask };
