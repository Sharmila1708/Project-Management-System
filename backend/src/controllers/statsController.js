const { prisma } = require('../config/database');

// GET /api/projects/:id/stats
const getProjectStats = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const project = await prisma.project.findFirst({ where: { id, userId } });
    if (!project) return res.status(404).json({ success: false, message: 'Project not found.' });

    const tasks = await prisma.task.findMany({ where: { projectId: id, userId } });

    // Status breakdown
    const statusCounts = { PENDING: 0, IN_PROGRESS: 0, COMPLETED: 0 };
    const priorityCounts = { LOW: 0, MEDIUM: 0, HIGH: 0 };

    tasks.forEach((t) => {
      statusCounts[t.status]++;
      priorityCounts[t.priority]++;
    });

    // Tasks completed per day (last 14 days)
    const twoWeeksAgo = new Date();
    twoWeeksAgo.setDate(twoWeeksAgo.getDate() - 13);

    const completedTasks = tasks.filter(
      (t) => t.status === 'COMPLETED' && new Date(t.updatedAt) >= twoWeeksAgo
    );

    const dailyMap = {};
    for (let i = 13; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = d.toISOString().split('T')[0];
      dailyMap[key] = 0;
    }
    completedTasks.forEach((t) => {
      const key = new Date(t.updatedAt).toISOString().split('T')[0];
      if (dailyMap[key] !== undefined) dailyMap[key]++;
    });

    const dailyCompletions = Object.entries(dailyMap).map(([date, count]) => ({
      date,
      completed: count,
    }));

    // Overdue tasks
    const now = new Date();
    const overdue = tasks.filter(
      (t) => t.dueDate && new Date(t.dueDate) < now && t.status !== 'COMPLETED'
    ).length;

    res.status(200).json({
      success: true,
      data: {
        project,
        totalTasks: tasks.length,
        statusCounts,
        priorityCounts,
        dailyCompletions,
        overdueTasks: overdue,
        completionRate: tasks.length > 0 ? Math.round((statusCounts.COMPLETED / tasks.length) * 100) : 0,
      },
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/stats/overview  — global stats for charts on dashboard
const getOverviewStats = async (req, res, next) => {
  try {
    const userId = req.user.id;

    const projects = await prisma.project.findMany({
      where: { userId },
      include: { tasks: true },
    });

    const projectStatusData = [
      { name: 'Not Started', value: projects.filter((p) => p.status === 'NOT_STARTED').length, fill: '#94a3b8' },
      { name: 'In Progress', value: projects.filter((p) => p.status === 'IN_PROGRESS').length, fill: '#6366f1' },
      { name: 'Completed', value: projects.filter((p) => p.status === 'COMPLETED').length, fill: '#22c55e' },
    ];

    const allTasks = projects.flatMap((p) => p.tasks);
    const taskStatusData = [
      { name: 'Pending', value: allTasks.filter((t) => t.status === 'PENDING').length, fill: '#f59e0b' },
      { name: 'In Progress', value: allTasks.filter((t) => t.status === 'IN_PROGRESS').length, fill: '#6366f1' },
      { name: 'Completed', value: allTasks.filter((t) => t.status === 'COMPLETED').length, fill: '#22c55e' },
    ];

    const taskPriorityData = [
      { name: 'Low', value: allTasks.filter((t) => t.priority === 'LOW').length, fill: '#94a3b8' },
      { name: 'Medium', value: allTasks.filter((t) => t.priority === 'MEDIUM').length, fill: '#f59e0b' },
      { name: 'High', value: allTasks.filter((t) => t.priority === 'HIGH').length, fill: '#ef4444' },
    ];

    // Per-project task completion
    const projectCompletionData = projects.map((p) => ({
      name: p.name.length > 15 ? p.name.slice(0, 15) + '…' : p.name,
      total: p.tasks.length,
      completed: p.tasks.filter((t) => t.status === 'COMPLETED').length,
      pending: p.tasks.filter((t) => t.status === 'PENDING').length,
    }));

    res.status(200).json({
      success: true,
      data: { projectStatusData, taskStatusData, taskPriorityData, projectCompletionData },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getProjectStats, getOverviewStats };
