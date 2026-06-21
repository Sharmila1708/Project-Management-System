const { prisma } = require('../config/database');
const logger = require('../config/logger');

// GET /api/dashboard
const getDashboardStats = async (req, res, next) => {
  try {
    const userId = req.user.id;

    const [
      totalProjects,
      projectsInProgress,
      completedProjects,
      notStartedProjects,
      totalTasks,
      completedTasks,
      pendingTasks,
      inProgressTasks,
      recentProjects,
      recentTasks,
    ] = await Promise.all([
      prisma.project.count({ where: { userId } }),
      prisma.project.count({ where: { userId, status: 'IN_PROGRESS' } }),
      prisma.project.count({ where: { userId, status: 'COMPLETED' } }),
      prisma.project.count({ where: { userId, status: 'NOT_STARTED' } }),
      prisma.task.count({ where: { userId } }),
      prisma.task.count({ where: { userId, status: 'COMPLETED' } }),
      prisma.task.count({ where: { userId, status: 'PENDING' } }),
      prisma.task.count({ where: { userId, status: 'IN_PROGRESS' } }),
      prisma.project.findMany({
        where: { userId },
        orderBy: { updatedAt: 'desc' },
        take: 5,
        include: { _count: { select: { tasks: true } } },
      }),
      prisma.task.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' },
        take: 5,
        include: { project: { select: { id: true, name: true } } },
      }),
    ]);

    res.status(200).json({
      success: true,
      data: {
        stats: {
          totalProjects,
          projectsInProgress,
          completedProjects,
          notStartedProjects,
          totalTasks,
          completedTasks,
          pendingTasks,
          inProgressTasks,
        },
        recentProjects: recentProjects.map((p) => ({
          ...p,
          taskCount: p._count.tasks,
          _count: undefined,
        })),
        recentTasks,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getDashboardStats };
