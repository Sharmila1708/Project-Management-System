import { useEffect, useState } from 'react';
import { statsAPI } from '../../api/extras';
import Spinner from '../../components/common/Spinner';
import {
  PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer,
} from 'recharts';
import toast from 'react-hot-toast';

const RADIAN = Math.PI / 180;
const renderLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent }) => {
  if (percent < 0.05) return null;
  const r = innerRadius + (outerRadius - innerRadius) * 0.5;
  const x = cx + r * Math.cos(-midAngle * RADIAN);
  const y = cy + r * Math.sin(-midAngle * RADIAN);
  return <text x={x} y={y} fill="white" textAnchor="middle" dominantBaseline="central" fontSize={12} fontWeight={600}>{`${(percent * 100).toFixed(0)}%`}</text>;
};

const ChartCard = ({ title, children }) => (
  <div className="card p-5">
    <h3 className="section-title mb-4">{title}</h3>
    {children}
  </div>
);

const Statistics = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    statsAPI.getOverview()
      .then((r) => setData(r.data.data))
      .catch(() => toast.error('Failed to load statistics.'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="flex justify-center py-20"><Spinner size="xl" /></div>;

  const { projectStatusData, taskStatusData, taskPriorityData, projectCompletionData } = data;
  const hasProjects = projectCompletionData?.some((p) => p.total > 0);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="page-title">Statistics & Charts</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">Visual overview of your project and task data</p>
      </div>

      {/* Row 1 — Pie charts */}
      <div className="grid md:grid-cols-3 gap-5">
        <ChartCard title="Project Status">
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie data={projectStatusData} cx="50%" cy="50%" outerRadius={80} dataKey="value" labelLine={false} label={renderLabel}>
                {projectStatusData.map((entry, i) => <Cell key={i} fill={entry.fill} />)}
              </Pie>
              <Tooltip formatter={(v, n) => [v, n]} />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Task Status">
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie data={taskStatusData} cx="50%" cy="50%" outerRadius={80} dataKey="value" labelLine={false} label={renderLabel}>
                {taskStatusData.map((entry, i) => <Cell key={i} fill={entry.fill} />)}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Task Priority">
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie data={taskPriorityData} cx="50%" cy="50%" outerRadius={80} dataKey="value" labelLine={false} label={renderLabel}>
                {taskPriorityData.map((entry, i) => <Cell key={i} fill={entry.fill} />)}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      {/* Row 2 — Bar chart project completion */}
      {hasProjects && (
        <ChartCard title="Task Completion by Project">
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={projectCompletionData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="name" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} allowDecimals={false} />
              <Tooltip />
              <Legend />
              <Bar dataKey="completed" name="Completed" fill="#22c55e" radius={[4, 4, 0, 0]} />
              <Bar dataKey="pending" name="Pending" fill="#f59e0b" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      )}

      {/* Summary cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Total Projects', value: projectStatusData.reduce((a, b) => a + b.value, 0), color: 'text-primary-600' },
          { label: 'Completed Projects', value: projectStatusData.find((d) => d.name === 'Completed')?.value ?? 0, color: 'text-green-600' },
          { label: 'Total Tasks', value: taskStatusData.reduce((a, b) => a + b.value, 0), color: 'text-violet-600' },
          { label: 'Completed Tasks', value: taskStatusData.find((d) => d.name === 'Completed')?.value ?? 0, color: 'text-green-600' },
        ].map((s) => (
          <div key={s.label} className="card p-4 text-center">
            <p className={`text-3xl font-bold ${s.color}`}>{s.value}</p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{s.label}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Statistics;
