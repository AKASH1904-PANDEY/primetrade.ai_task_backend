import { useEffect, useState } from 'react';
import { adminService } from '../services/api';

export default function AdminPage() {
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(null);
  const [toast, setToast] = useState(null);

  const showToast = (msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const load = async () => {
    setLoading(true);
    try {
      const [statsRes, usersRes] = await Promise.all([
        adminService.getStats(),
        adminService.getUsers({ limit: 50 }),
      ]);
      setStats(statsRes.data.data);
      setUsers(usersRes.data.data);
    } catch {
      showToast('Failed to load admin data', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const handleRoleToggle = async (user) => {
    const newRole = user.role === 'admin' ? 'user' : 'admin';
    if (!window.confirm(`Change ${user.name}'s role to ${newRole}?`)) return;
    setActionLoading(user.id + '_role');
    try {
      await adminService.updateRole(user.id, newRole);
      showToast(`${user.name} is now ${newRole}`);
      load();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed', 'error');
    } finally {
      setActionLoading(null);
    }
  };

  const handleStatusToggle = async (user) => {
    setActionLoading(user.id + '_status');
    try {
      await adminService.toggleStatus(user.id);
      showToast(`${user.name} ${user.isActive ? 'deactivated' : 'activated'}`);
      load();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed', 'error');
    } finally {
      setActionLoading(null);
    }
  };

  return (
    <div style={{ padding: 32 }}>
      {toast && (
        <div className={`alert alert-${toast.type === 'error' ? 'error' : 'success'}`}
          style={{ position: 'fixed', top: 24, right: 24, zIndex: 9999, width: 320 }}>
          {toast.type === 'error' ? '⚠' : '✓'} {toast.msg}
        </div>
      )}

      <div style={{ marginBottom: 32 }}>
        <h1 style={{ fontSize: 26, fontWeight: 800 }}>Admin Panel</h1>
        <p style={{ color: 'var(--text-muted)', fontSize: 14 }}>User management & platform stats</p>
      </div>

      {/* Stats */}
      {stats && !loading && (
        <div className="grid-4" style={{ marginBottom: 32 }}>
          {[
            { label: 'Total Users', value: stats.totalUsers, color: 'var(--accent)', icon: '◈' },
            { label: 'Total Tasks', value: stats.totalTasks, color: 'var(--info)', icon: '◉' },
            { label: 'High Priority', value: stats.tasksByPriority?.high || 0, color: 'var(--danger)', icon: '⬟' },
            { label: 'Completed', value: stats.tasksByStatus?.done || 0, color: 'var(--success)', icon: '✦' },
          ].map(({ label, value, color, icon }) => (
            <div key={label} className="card">
              <div style={{ fontSize: 24, marginBottom: 8 }}>{icon}</div>
              <div style={{ fontSize: 30, fontFamily: 'var(--font-display)', fontWeight: 800, color }}>{value}</div>
              <div style={{ color: 'var(--text-muted)', fontSize: 13, marginTop: 4 }}>{label}</div>
            </div>
          ))}
        </div>
      )}

      {/* Users Table */}
      <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 16 }}>Users</h2>

      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: 64 }}>
          <div className="spinner spinner-lg" />
        </div>
      ) : (
        <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border)', background: 'var(--surface2)' }}>
                {['User', 'Email', 'Role', 'Status', 'Joined', 'Actions'].map((h) => (
                  <th key={h} style={{
                    padding: '12px 16px', textAlign: 'left', fontSize: 12,
                    color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em'
                  }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {users.map((user, i) => (
                <tr key={user.id} style={{
                  borderBottom: i < users.length - 1 ? '1px solid var(--border)' : 'none',
                  transition: 'background 0.15s',
                }}
                  onMouseEnter={(e) => e.currentTarget.style.background = 'var(--surface2)'}
                  onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                >
                  <td style={{ padding: '12px 16px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div style={{
                        width: 30, height: 30, borderRadius: '50%',
                        background: 'linear-gradient(135deg, var(--accent), var(--accent-light))',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontSize: 12, fontWeight: 700, color: '#fff', flexShrink: 0,
                      }}>{user.name?.[0]?.toUpperCase()}</div>
                      <span style={{ fontSize: 14, fontWeight: 500 }}>{user.name}</span>
                    </div>
                  </td>
                  <td style={{ padding: '12px 16px', fontSize: 13, color: 'var(--text-muted)' }}>{user.email}</td>
                  <td style={{ padding: '12px 16px' }}>
                    <span className={`badge badge-${user.role}`}>{user.role}</span>
                  </td>
                  <td style={{ padding: '12px 16px' }}>
                    <span className={`badge ${user.isActive ? 'badge-done' : 'badge-todo'}`}>
                      {user.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td style={{ padding: '12px 16px', fontSize: 13, color: 'var(--text-muted)' }}>
                    {new Date(user.createdAt).toLocaleDateString()}
                  </td>
                  <td style={{ padding: '12px 16px' }}>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button className="btn btn-ghost btn-sm"
                        onClick={() => handleRoleToggle(user)}
                        disabled={!!actionLoading}>
                        {actionLoading === user.id + '_role' ? <span className="spinner" style={{ width: 12, height: 12 }} /> : (user.role === 'admin' ? '→ User' : '→ Admin')}
                      </button>
                      <button className={`btn btn-sm ${user.isActive ? 'btn-danger' : 'btn-ghost'}`}
                        onClick={() => handleStatusToggle(user)}
                        disabled={!!actionLoading}>
                        {actionLoading === user.id + '_status' ? <span className="spinner" style={{ width: 12, height: 12 }} /> : (user.isActive ? 'Deactivate' : 'Activate')}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
