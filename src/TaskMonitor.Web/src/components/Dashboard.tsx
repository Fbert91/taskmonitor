import type { Task } from '@/types';
import { TaskStatus } from '@/types';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, BarChart, Bar, XAxis, YAxis } from 'recharts';

interface DashboardProps {
  tasks: Task[];
  projectName?: string;
}

export const Dashboard = ({ tasks, projectName = 'Project' }: DashboardProps) => {
  // Calculate stats
  const total = tasks.length;
  const completed = tasks.filter((t) => t.status === TaskStatus.Done).length;
  const inProgress = tasks.filter((t) => t.status === TaskStatus.InProgress).length;
  const todo = tasks.filter((t) => t.status === TaskStatus.Todo).length;

  const totalEstimated = tasks.reduce((sum, t) => sum + (t.estimatedHours || 0), 0);
  const totalActual = tasks.reduce((sum, t) => sum + (t.actualHours || 0), 0);

  const completionPercentage = total > 0 ? Math.round((completed / total) * 100) : 0;

  // Prepare chart data
  const statusData = [
    { name: 'To Do', value: todo, fill: '#6b7280' },
    { name: 'In Progress', value: inProgress, fill: '#3b82f6' },
    { name: 'Done', value: completed, fill: '#10b981' },
  ].filter((item) => item.value > 0);

  const hoursData = [
    { name: 'Estimated', value: totalEstimated },
    { name: 'Actual', value: totalActual },
  ];

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
          {projectName} Dashboard
        </h2>
        <p className="text-gray-600 dark:text-gray-400">Track your project progress</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <StatCard label="Total Tasks" value={total} color="bg-blue-500" />
        <StatCard label="Completed" value={completed} color="bg-green-500" />
        <StatCard label="In Progress" value={inProgress} color="bg-blue-400" />
        <StatCard label="To Do" value={todo} color="bg-gray-500" />
      </div>

      {/* Completion Percentage */}
      <div className="bg-white dark:bg-gray-800 rounded-lg p-6 border border-gray-200 dark:border-gray-700">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          Completion Rate
        </h3>
        <div className="flex items-center gap-6">
          <div className="flex-1">
            <div className="relative w-32 h-32 mx-auto">
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="text-center">
                  <div className="text-3xl font-bold text-blue-600">{completionPercentage}%</div>
                  <div className="text-xs text-gray-500 dark:text-gray-400">Complete</div>
                </div>
              </div>
              <svg className="w-32 h-32 transform -rotate-90">
                <circle
                  cx="64"
                  cy="64"
                  r="56"
                  fill="none"
                  stroke="#e5e7eb"
                  strokeWidth="8"
                  className="dark:stroke-gray-700"
                />
                <circle
                  cx="64"
                  cy="64"
                  r="56"
                  fill="none"
                  stroke="#3b82f6"
                  strokeWidth="8"
                  strokeDasharray={`${(completionPercentage / 100) * 351.858} 351.858`}
                  className="transition-all duration-500"
                />
              </svg>
            </div>
          </div>
          <div className="flex-1 space-y-2">
            <p className="text-gray-600 dark:text-gray-400">
              <span className="font-semibold text-gray-900 dark:text-white">{completed}</span> of{' '}
              <span className="font-semibold text-gray-900 dark:text-white">{total}</span> tasks
              completed
            </p>
            <p className="text-sm text-gray-500 dark:text-gray-500">
              Keep up the great work! 🎉
            </p>
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Task Status Distribution */}
        <div className="bg-white dark:bg-gray-800 rounded-lg p-6 border border-gray-200 dark:border-gray-700">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            Task Status Distribution
          </h3>
          {statusData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={statusData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, value }) => `${name}: ${value}`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {statusData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-60 flex items-center justify-center text-gray-500 dark:text-gray-400">
              No tasks to display
            </div>
          )}
        </div>

        {/* Hours Comparison */}
        <div className="bg-white dark:bg-gray-800 rounded-lg p-6 border border-gray-200 dark:border-gray-700">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            Hours: Estimated vs Actual
          </h3>
          {hoursData.some((h) => h.value > 0) ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={hoursData}>
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="value" fill="#3b82f6" />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-60 flex items-center justify-center text-gray-500 dark:text-gray-400">
              No hours logged
            </div>
          )}
        </div>
      </div>

      {/* Time Summary */}
      <div className="bg-white dark:bg-gray-800 rounded-lg p-6 border border-gray-200 dark:border-gray-700">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          Time Summary
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
            <p className="text-sm text-gray-600 dark:text-gray-400">Total Estimated</p>
            <p className="text-2xl font-bold text-gray-900 dark:text-white">
              {totalEstimated.toFixed(1)}h
            </p>
          </div>
          <div className="p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
            <p className="text-sm text-gray-600 dark:text-gray-400">Total Actual</p>
            <p className="text-2xl font-bold text-gray-900 dark:text-white">
              {totalActual.toFixed(1)}h
            </p>
          </div>
          <div className="p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
            <p className="text-sm text-gray-600 dark:text-gray-400">Difference</p>
            <p
              className={`text-2xl font-bold ${
                totalActual <= totalEstimated
                  ? 'text-green-600 dark:text-green-400'
                  : 'text-red-600 dark:text-red-400'
              }`}
            >
              {(totalEstimated - totalActual).toFixed(1)}h
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

const StatCard = ({
  label,
  value,
  color,
}: {
  label: string;
  value: number;
  color: string;
}) => (
  <div className="bg-white dark:bg-gray-800 rounded-lg p-6 border border-gray-200 dark:border-gray-700">
    <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">{label}</p>
    <div className="flex items-center gap-4">
      <div className={`${color} w-12 h-12 rounded-lg opacity-20`} />
      <p className="text-3xl font-bold text-gray-900 dark:text-white">{value}</p>
    </div>
  </div>
);
