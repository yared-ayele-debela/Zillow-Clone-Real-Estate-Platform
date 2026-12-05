import { useEffect, useState } from 'react';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { ArrowDownTrayIcon } from '@heroicons/react/24/outline';
import adminService from '../services/adminService';
import AdminLayout from '../components/admin/AdminLayout';

const COLORS = [
  'var(--primary)',
  'var(--success)',
  'var(--warning)',
  'var(--danger)',
  'var(--primary-hover)',
  'var(--text-muted)',
];

const AdminAnalytics = () => {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      const data = await adminService.getAnalytics();
      setAnalytics(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load analytics');
      console.error('Analytics error:', err);
    } finally {
      setLoading(false);
    }
  };

  const exportData = () => {
    if (!analytics) return;
    
    const csv = [
      ['Metric', 'Value'],
      ['Total Properties', analytics.property_stats?.total || 0],
      ['Approved Properties', analytics.property_stats?.approved || 0],
      ['Pending Properties', analytics.property_stats?.pending || 0],
      ['Featured Properties', analytics.property_stats?.featured || 0],
      ['Total Users', analytics.user_stats?.total || 0],
      ['Agents', analytics.user_stats?.agents || 0],
      ['Buyers', analytics.user_stats?.buyers || 0],
    ].map(row => row.join(',')).join('\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `analytics_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  if (loading) {
    return (
      <AdminLayout>
        <div className="min-h-screen bg-bg flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
            <p className="mt-4 text-text-muted">Loading analytics...</p>
          </div>
        </div>
      </AdminLayout>
    );
  }

  if (error) {
    return (
      <AdminLayout>
        <div className="min-h-screen bg-bg flex items-center justify-center">
          <div className="text-center">
            <p className="text-danger mb-4">{error}</p>
            <button
              onClick={fetchAnalytics}
              className="px-4 py-2 bg-primary text-on-primary rounded-md hover:bg-primary-hover"
            >
              Retry
            </button>
          </div>
        </div>
      </AdminLayout>
    );
  }

  const propertyStats = analytics?.property_stats || {};
  const userStats = analytics?.user_stats || {};
  const propertiesByMonth = analytics?.properties_by_month || [];
  const usersByMonth = analytics?.users_by_month || [];
  const popularLocations = analytics?.popular_locations || [];

  // Prepare data for pie charts
  const propertyStatusData = [
    { name: 'For Sale', value: propertyStats.for_sale || 0 },
    { name: 'For Rent', value: propertyStats.for_rent || 0 },
    { name: 'Sold', value: propertyStats.sold || 0 },
  ].filter(item => item.value > 0);

  const userRoleData = [
    { name: 'Agents', value: userStats.agents || 0 },
    { name: 'Buyers', value: userStats.buyers || 0 },
  ].filter(item => item.value > 0);

  return (
    <AdminLayout>
      <main className="mx-auto max-w-8xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">
        <header className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-primary">Insights</p>
            <h1 className="mt-1 text-3xl font-bold tracking-tight text-text">Analytics</h1>
            <p className="mt-2 text-sm text-text-muted">Platform activity and marketplace performance.</p>
          </div>
          <button
            onClick={exportData}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-on-primary transition hover:bg-primary-hover"
          >
            <ArrowDownTrayIcon className="h-5 w-5" />
            Export Data
          </button>
        </header>

        <section aria-label="Analytics summary" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-xl border border-border bg-surface p-5 shadow-sm">
            <p className="text-sm font-medium text-text-muted">Total properties</p>
            <p className="mt-3 text-3xl font-semibold tracking-tight text-text">{Number(propertyStats.total || 0).toLocaleString()}</p>
          </div>
          <div className="rounded-xl border border-border bg-surface p-5 shadow-sm">
            <p className="text-sm font-medium text-text-muted">Approved properties</p>
            <p className="mt-3 text-3xl font-semibold tracking-tight text-text">{Number(propertyStats.approved || 0).toLocaleString()}</p>
          </div>
          <div className="rounded-xl border border-border bg-surface p-5 shadow-sm">
            <p className="text-sm font-medium text-text-muted">Total users</p>
            <p className="mt-3 text-3xl font-semibold tracking-tight text-text">{Number(userStats.total || 0).toLocaleString()}</p>
          </div>
          <div className="rounded-xl border border-border bg-surface p-5 shadow-sm">
            <p className="text-sm font-medium text-text-muted">Active users</p>
            <p className="mt-3 text-3xl font-semibold tracking-tight text-text">{Number(userStats.active || 0).toLocaleString()}</p>
          </div>
        </section>

        <section aria-label="Platform charts" className="grid grid-cols-1 gap-5 xl:grid-cols-2">
          {/* Properties by Month */}
          <article className="min-w-0 rounded-xl border border-border bg-surface p-5 shadow-sm">
            <div className="mb-4">
              <h2 className="text-base font-semibold text-text">Properties created</h2>
              <p className="mt-1 text-sm text-text-muted">Monthly totals for the last 12 months.</p>
            </div>
            {propertiesByMonth.length > 0 ? (
              <ResponsiveContainer width="100%" height={290}>
                <LineChart data={propertiesByMonth}>
                  <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" />
                  <XAxis dataKey="month" stroke="var(--text-muted)" />
                  <YAxis stroke="var(--text-muted)" />
                  <Tooltip contentStyle={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--text)' }} labelStyle={{ color: 'var(--text)' }} itemStyle={{ color: 'var(--text)' }} />
                  <Legend wrapperStyle={{ color: 'var(--text-muted)' }} />
                  <Line type="monotone" dataKey="count" stroke="var(--primary)" name="Properties" />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <p className="py-16 text-center text-sm text-text-muted">No property activity to display.</p>
            )}
          </article>

          {/* Users by Month */}
          <article className="min-w-0 rounded-xl border border-border bg-surface p-5 shadow-sm">
            <div className="mb-4">
              <h2 className="text-base font-semibold text-text">User registrations</h2>
              <p className="mt-1 text-sm text-text-muted">Monthly registrations for the last 12 months.</p>
            </div>
            {usersByMonth.length > 0 ? (
              <ResponsiveContainer width="100%" height={290}>
                <LineChart data={usersByMonth}>
                  <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" />
                  <XAxis dataKey="month" stroke="var(--text-muted)" />
                  <YAxis stroke="var(--text-muted)" />
                  <Tooltip contentStyle={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--text)' }} labelStyle={{ color: 'var(--text)' }} itemStyle={{ color: 'var(--text)' }} />
                  <Legend wrapperStyle={{ color: 'var(--text-muted)' }} />
                  <Line type="monotone" dataKey="count" stroke="var(--success)" name="Users" />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <p className="py-16 text-center text-sm text-text-muted">No registration activity to display.</p>
            )}
          </article>

          {/* Property Status Distribution */}
          <article className="min-w-0 rounded-xl border border-border bg-surface p-5 shadow-sm">
            <div className="mb-4">
              <h2 className="text-base font-semibold text-text">Property status mix</h2>
              <p className="mt-1 text-sm text-text-muted">Share of listings by transaction status.</p>
            </div>
            {propertyStatusData.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={propertyStatusData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    outerRadius={80}
                    fill="var(--primary)"
                    dataKey="value"
                  >
                    {propertyStatusData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--text)' }} labelStyle={{ color: 'var(--text)' }} itemStyle={{ color: 'var(--text)' }} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <p className="py-16 text-center text-sm text-text-muted">No property status data to display.</p>
            )}
          </article>

          {/* User Role Distribution */}
          <article className="min-w-0 rounded-xl border border-border bg-surface p-5 shadow-sm">
            <div className="mb-4">
              <h2 className="text-base font-semibold text-text">User role mix</h2>
              <p className="mt-1 text-sm text-text-muted">Distribution of agents and buyers.</p>
            </div>
            {userRoleData.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={userRoleData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    outerRadius={80}
                    fill="var(--primary)"
                    dataKey="value"
                  >
                    {userRoleData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--text)' }} labelStyle={{ color: 'var(--text)' }} itemStyle={{ color: 'var(--text)' }} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <p className="py-16 text-center text-sm text-text-muted">No user role data to display.</p>
            )}
          </article>
        </section>

        {/* Popular Locations */}
        <section className="rounded-xl border border-border bg-surface p-5 shadow-sm">
          <div className="mb-4">
            <h2 className="text-base font-semibold text-text">Popular locations</h2>
            <p className="mt-1 text-sm text-text-muted">Areas with the highest number of listings.</p>
          </div>
          {popularLocations.length > 0 ? (
            <ResponsiveContainer width="100%" height={360}>
              <BarChart data={popularLocations.slice(0, 10)}>
                <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" />
                <XAxis dataKey="city" angle={-45} textAnchor="end" height={100} stroke="var(--text-muted)" />
                <YAxis stroke="var(--text-muted)" />
                <Tooltip contentStyle={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--text)' }} labelStyle={{ color: 'var(--text)' }} itemStyle={{ color: 'var(--text)' }} />
                <Bar dataKey="count" fill="var(--primary)" name="Properties" />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <p className="py-16 text-center text-sm text-text-muted">No location data to display.</p>
          )}
        </section>

        {/* Statistics Tables */}
        <section className="grid grid-cols-1 gap-5 xl:grid-cols-2">
          <article className="rounded-xl border border-border bg-surface p-5 shadow-sm">
            <h2 className="mb-4 text-base font-semibold text-text">Property summary</h2>
            <table className="min-w-full text-sm">
              <tbody className="divide-y divide-border">
                <tr>
                  <td className="py-3 text-text-muted">Total properties</td>
                  <td className="py-3 text-right font-semibold tabular-nums text-text">{propertyStats.total || 0}</td>
                </tr>
                <tr>
                  <td className="py-3 text-text-muted">Approved</td>
                  <td className="py-3 text-right font-semibold tabular-nums text-text">{propertyStats.approved || 0}</td>
                </tr>
                <tr>
                  <td className="py-3 text-text-muted">Pending</td>
                  <td className="py-3 text-right font-semibold tabular-nums text-text">{propertyStats.pending || 0}</td>
                </tr>
                <tr>
                  <td className="py-3 text-text-muted">Featured</td>
                  <td className="py-3 text-right font-semibold tabular-nums text-text">{propertyStats.featured || 0}</td>
                </tr>
                <tr>
                  <td className="py-3 text-text-muted">For Sale</td>
                  <td className="py-3 text-right font-semibold tabular-nums text-text">{propertyStats.for_sale || 0}</td>
                </tr>
                <tr>
                  <td className="py-3 text-text-muted">For Rent</td>
                  <td className="py-3 text-right font-semibold tabular-nums text-text">{propertyStats.for_rent || 0}</td>
                </tr>
                <tr>
                  <td className="py-3 text-text-muted">Sold</td>
                  <td className="py-3 text-right font-semibold tabular-nums text-text">{propertyStats.sold || 0}</td>
                </tr>
              </tbody>
            </table>
          </article>

          <article className="rounded-xl border border-border bg-surface p-5 shadow-sm">
            <h2 className="mb-4 text-base font-semibold text-text">User summary</h2>
            <table className="min-w-full text-sm">
              <tbody className="divide-y divide-border">
                <tr>
                  <td className="py-3 text-text-muted">Total users</td>
                  <td className="py-3 text-right font-semibold tabular-nums text-text">{userStats.total || 0}</td>
                </tr>
                <tr>
                  <td className="py-3 text-text-muted">Agents</td>
                  <td className="py-3 text-right font-semibold tabular-nums text-text">{userStats.agents || 0}</td>
                </tr>
                <tr>
                  <td className="py-3 text-text-muted">Buyers</td>
                  <td className="py-3 text-right font-semibold tabular-nums text-text">{userStats.buyers || 0}</td>
                </tr>
                <tr>
                  <td className="py-3 text-text-muted">Active</td>
                  <td className="py-3 text-right font-semibold tabular-nums text-text">{userStats.active || 0}</td>
                </tr>
                <tr>
                  <td className="py-3 text-text-muted">Verified</td>
                  <td className="py-3 text-right font-semibold tabular-nums text-text">{userStats.verified || 0}</td>
                </tr>
              </tbody>
            </table>
          </article>
        </section>
      </main>
    </AdminLayout>
  );
};

export default AdminAnalytics;
