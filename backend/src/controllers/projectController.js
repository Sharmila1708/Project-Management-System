const { prisma } = require('../config/database');
const logger = require('../config/logger');
const { createNotification } = require('./notificationController');

// GET /api/projects
const getProjects = async (req, res, next) => {
  try {
    const { status, search, page = 1, limit = 20 } = req.query;
    const userId = req.user.id;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const where = {
      userId,
      ...(status && { status }),
      ...(search && {
        name: { contains: search, mode: 'insensitive' },
      }),
    };

    const [projects, total] = await Promise.all([
      prisma.project.findMany({
        where,
        include: {
          _count: { select: { tasks: true } },
          tasks: {
            select: { status: true },
          },
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: parseInt(limit),
      }),
      prisma.project.count({ where }),
    ]);

    const projectsWithStats = projects.map((p) => ({
      ...p,
      taskCount: p._count.tasks,
      completedTaskCount: p.tasks.filter((t) => t.status === 'COMPLETED').length,
      tasks: undefined,
      _count: undefined,
    }));

    res.status(200).json({
      success: true,
      data: {
        projects: projectsWithStats,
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

// GET /api/projects/:id
const getProjectById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const project = await prisma.project.findFirst({
      where: { id, userId },
      include: {
        _count: { select: { tasks: true } },
      },
    });

    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found.',
      });
    }

    res.status(200).json({
      success: true,
      data: { project },
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/projects
const createProject = async (req, res, next) => {
  try {
    const { name, description, status, startDate, endDate } = req.body;
    const userId = req.user.id;

    const project = await prisma.project.create({
      data: {
        name,
        description: description || null,
        status: status || 'NOT_STARTED',
        startDate: startDate || null,
        endDate: endDate || null,
        userId,
      },
    });

    logger.info(`Project created: ${project.id} by user: ${userId}`);
    await createNotification({ userId, title: 'Project Created', message: `Project "${project.name}" was created successfully.`, type: 'SUCCESS' });

    res.status(201).json({
      success: true,
      message: 'Project created successfully.',
      data: { project },
    });
  } catch (error) {
    next(error);
  }
};

// PUT /api/projects/:id
const updateProject = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    // Verify ownership
    const existing = await prisma.project.findFirst({ where: { id, userId } });
    if (!existing) {
      return res.status(404).json({
        success: false,
        message: 'Project not found.',
      });
    }

    const { name, description, status, startDate, endDate } = req.body;

    const updateData = {};
    if (name !== undefined) updateData.name = name;
    if (description !== undefined) updateData.description = description;
    if (status !== undefined) updateData.status = status;
    if (startDate !== undefined) updateData.startDate = startDate;
    if (endDate !== undefined) updateData.endDate = endDate;

    const project = await prisma.project.update({
      where: { id },
      data: updateData,
    });

    logger.info(`Project updated: ${id} by user: ${userId}`);
    await createNotification({ userId, title: 'Project Updated', message: `Project "${project.name}" was updated.`, type: 'INFO' });

    res.status(200).json({
      success: true,
      message: 'Project updated successfully.',
      data: { project },
    });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/projects/:id
const deleteProject = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const existing = await prisma.project.findFirst({ where: { id, userId } });
    if (!existing) {
      return res.status(404).json({
        success: false,
        message: 'Project not found.',
      });
    }

    await prisma.project.delete({ where: { id } });

    logger.info(`Project deleted: ${id} by user: ${userId}`);
    await createNotification({ userId, title: 'Project Deleted', message: `Project "${existing.name}" was deleted.`, type: 'WARNING' });

    res.status(200).json({
      success: true,
      message: 'Project deleted successfully.',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getProjects, getProjectById, createProject, updateProject, deleteProject };
