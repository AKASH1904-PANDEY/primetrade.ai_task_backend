import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { taskService, adminService } from '../services/api';

const StatCard = ({ label, value, color, icon }) => (
  <div className="card" style={{ position: 'relative', overflow: 'hidden' }}>
    <div style={{
      position: 'absolute', top: -20, right: -20, width: 80, height: 80,
      background: `radial-gradient(circle, ${color}20 0%, transparent 70%)`,
      borderRadius: '50%',
    }} />
    <div style={{ fontSize: 28, marginBottom: 8 }}>{icon}</div>
    <div style={{ fontSize: 32, fontFamily: 'var(--font-display)', fontWeight: 800, color }}>{value ?? '–'}</div>
    <div style={{ color: 'var(--text-muted)', fontSize: 13, marginTop: 4 }}>{label}</div>
  </div>
);

export default function DashboardPage() {
  const { user, isAdmin } = useAuth();
  const [stats, setStats] = useState(null);
  const [recentTasks, setRecentTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [tasksRes, adminRes] = await Promise.allSettled([
          taskService.list({ limit: 5, sortBy: 'createdAt', order: 'desc' }),
          isAdmin ? adminService.getStats() : Promise.resolve(null),
        ]);
        if (tasksRes.status === 'fulfilled') setRecentTasks(tasksRes.value.data.data);
        if (adminRes.status === 'fulfilled' && adminRes.value) setStats(adminRes.value.data.data);
      } catch {}
      setLoading(false);
    };
    load();
  }, [isAdmin]);

  const taskCounts = recentTasks.reduce((acc, t) => {
    acc[t.status] = (acc[t.status] || 0) + 1; return acc;
  }, {});

  return (
    <div style={{ padding: 32 }}>
      {/* Header */}
      <div style={{ marginBottom: 32 }}>
        <h1 style={{ fontSize: 28, fontWeight: 800 }}>
          Good {new Date().getHours() < 12 ? 'morning' : new Date().getHours() < 18 ? 'afternoon' : 'evening'},{' '}
          <span style={{ color: 'var(--accent-light)' }}>{user?.name?.split(' ')[0]}</span> ✦
        </h1>
        <p style={{ color: 'var(--text-muted)', marginTop: 4 }}>Here's what's happening in your workspace.</p>
      </div>

      {/* Stats */}
      {loading ? (
        <div style={{ display: 'flex', gap: 12 }}>
          {[...Array(4)].map((_, i) => (
            <div key={i} className="card" style={{ flex: 1, height: 100, animation: 'pulse 1.5s infinite' }} />
          ))}
        </div>
      ) : (
        <div className="grid-4" style={{ marginBottom: 32 }}>
          {isAdmin && stats ? (
            <>
              <StatCard label="Total Users" value={stats.totalUsers} color="var(--accent)" icon="◈" />
              <StatCard label="Total Tasks" value={stats.totalTasks} color="var(--info)" icon="◉" />
              <StatCard label="In Progress" value={stats.tasksByStatus?.in_progress || 0} color="var(--warning)" icon="◎" />
              <StatCard label="Completed" value={stats.tasksByStatus?.done || 0} color="var(--success)" icon="✦" />
            </>
          ) : (
            <>
              <StatCard label="To Do" value={taskCounts.todo || 0} color="var(--text-muted)" icon="◎" />
              <StatCard label="In Progress" value={taskCounts.in_progress || 0} color="var(--info)" icon="◉" />
              <StatCard label="Completed" value={taskCounts.done || 0} color="var(--success)" icon="✦" />
              <StatCard label="Recent Tasks" value={recentTasks.length} color="var(--accent)" icon="◈" />
            </>
          )}
        </div>
      )}

      {/* Recent Tasks */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <h2 style={{ fontSize: 18, fontWeight: 700 }}>Recent Tasks</h2>
        <Link to="/tasks" className="btn btn-ghost btn-sm">View all →</Link>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {recentTasks.length === 0 && !loading ? (
          <div className="empty-state" style={{ padding: 40 }}>
            <span className="empty-icon">◈</span>
            <div>No tasks yet.</div>
            <Link to="/tasks" className="btn btn-primary btn-sm" style={{ marginTop: 8 }}>Create your first task</Link>
          </div>
        ) : recentTasks.map((task) => (
          <div key={task.id} className="card card-sm" style={{
            display: 'flex', alignItems: 'center', gap: 16,
            transition: 'border-color 0.2s', cursor: 'default',
          }}
            onMouseEnter={(e) => e.currentTarget.style.borderColor = 'var(--border-hover)'}
            onMouseLeave={(e) => e.currentTarget.style.borderColor = 'var(--border)'}
          >
            <span className={`badge badge-${task.status}`}>{task.status.replace('_', ' ')}</span>
            <span style={{ flex: 1, fontSize: 14, fontWeight: 500 }}>{task.title}</span>
            <span className={`badge badge-${task.priority}`}>{task.priority}</span>
            {task.dueDate && (
              <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                {new Date(task.dueDate).toLocaleDateString()}
              </span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
