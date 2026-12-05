import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  UsersIcon,
  HomeIcon,
  CheckCircleIcon,
  ClockIcon,
  EnvelopeIcon,
  ChartBarIcon,
  CreditCardIcon,
  UserCircleIcon,
} from '@heroicons/react/24/outline';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import adminService from '../services/adminService';
import AdminLayout from '../components/admin/AdminLayout';
import { DEFAULT_PROPERTY_IMAGE } from '../utils/defaultImages';

const AdminDashboard = () => {
  const [dashboardData, setDashboardData] = useState(null);
  const [advancedReport, setAdvancedReport] = useState(null);
  const [reportFilters, setReportFilters] = useState({
    start_date: '',
    end_date: '',
    group_by: 'day',
  });
  const [loadingReport, setLoadingReport] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const today = new Date();
    const start = new Date();
    start.setDate(today.getDate() - 29);

    const defaultFilters = {
      start_date: start.toISOString().split('T')[0],
      end_date: today.toISOString().split('T')[0],
      group_by: 'day',
    };

    setReportFilters(defaultFilters);
    fetchDashboard(defaultFilters);
  }, []);

  const fetchDashboard = async (filters = reportFilters) => {
    try {
      setLoading(true);
      const [dashboard, report] = await Promise.all([
        adminService.getDashboard(),
        adminService.getAdvancedReport(filters),
      ]);
      setDashboardData(dashboard);
      setAdvancedReport(report);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load dashboard');
      console.error('Dashboard error:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-bg flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-text-muted">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-bg flex items-center justify-center">
        <div className="text-center">
          <p className="text-danger mb-4">{error}</p>
          <button
            onClick={fetchDashboard}
            className="px-4 py-2 bg-primary text-on-primary rounded-md hover:bg-primary-hover"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  const stats = dashboardData?.statistics || {};
  const reportKpis = advancedReport?.kpis || {};

  const combinedTrendData = (() => {
    const map = new Map();

    (advancedReport?.trends?.users || []).forEach((item) => {
      map.set(item.bucket, { bucket: item.bucket, users: Number(item.count || 0), properties: 0, messages: 0 });
    });

    (advancedReport?.trends?.properties || []).forEach((item) => {
      const existing = map.get(item.bucket) || { bucket: item.bucket, users: 0, properties: 0, messages: 0 };
      existing.properties = Number(item.count || 0);
      map.set(item.bucket, existing);
    });

    (advancedReport?.trends?.messages || []).forEach((item) => {
      const existing = map.get(item.bucket) || { bucket: item.bucket, users: 0, properties: 0, messages: 0 };
      existing.messages = Number(item.count || 0);
      map.set(item.bucket, existing);
    });

    return Array.from(map.values()).sort((a, b) => a.bucket.localeCompare(b.bucket));
  })();

  const applyReportFilters = async () => {
    try {
      setLoadingReport(true);
      const report = await adminService.getAdvancedReport(reportFilters);
      setAdvancedReport(report);
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to load advanced report');
    } finally {
      setLoadingReport(false);
    }
  };

  const growthClass = (value) => {
    if ((value || 0) > 0) return 'text-success';
    if ((value || 0) < 0) return 'text-danger';
    return 'text-text-muted';
  };

  const statCards = [
    {
      title: 'Total Users',
      value: stats.total_users || 0,
      icon: UsersIcon,
      color: 'bg-primary-soft',
      textColor: 'text-primary',
      link: '/admin/users',
    },
    {
      title: 'Total Properties',
      value: stats.total_properties || 0,
      icon: HomeIcon,
      color: 'bg-success-soft',
      textColor: 'text-success',
      link: '/admin/properties',
    },
    {
      title: 'Active Subscriptions',
      value: stats.active_subscriptions || 0,
      icon: CreditCardIcon,
      color: 'bg-primary-soft',
      textColor: 'text-primary',
    },
    {
      title: 'Active Listings',
      value: stats.active_listings || 0,
      icon: CheckCircleIcon,
      color: 'bg-success-soft',
      textColor: 'text-success',
    },
    {
      title: 'Pending Approvals',
      value: stats.pending_approvals || 0,
      icon: ClockIcon,
      color: 'bg-warning-soft',
      textColor: 'text-warning',
      link: '/admin/properties?is_approved=false',
    },
    {
      title: 'Pending Reviews',
      value: stats.pending_reviews || 0,
      icon: ClockIcon,
      color: 'bg-warning-soft',
      textColor: 'text-warning',
      link: '/admin/reviews',
    },
    {
      title: 'Total Messages',
      value: stats.total_messages || 0,
      icon: EnvelopeIcon,
      color: 'bg-surface-2',
      textColor: 'text-text-muted',
    },
  ];

  return (
    <AdminLayout>
      <div className="mx-auto max-w-8xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-text">Admin Dashboard</h1>
            <p className="mt-2 text-text-muted">Platform performance and recent activity.</p>
          </div>
          <Link
            to="/admin/analytics"
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-on-primary transition hover:bg-primary-hover"
          >
            <ChartBarIcon className="h-5 w-5" />
            Open analytics
          </Link>
        </div>

        <section aria-label="Platform overview" className="mb-8">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-text">Platform overview</h2>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {statCards.map((stat) => {
              const Icon = stat.icon;
              const content = (
                <div className="h-full rounded-xl border border-border bg-surface p-5 shadow-sm transition group-hover:-translate-y-0.5 group-hover:shadow-md">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="text-sm font-medium text-text-muted">{stat.title}</p>
                      <p className="mt-3 text-3xl font-semibold tracking-tight text-text">
                        {Number(stat.value).toLocaleString()}
                      </p>
                    </div>
                    <span className={`rounded-xl p-3 ${stat.color}`}>
                      <Icon className={`h-5 w-5 ${stat.textColor}`} />
                    </span>
                  </div>
                </div>
              );

              return stat.link ? (
                <Link
                  key={stat.title}
                  to={stat.link}
                  className="group rounded-xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
                >
                  {content}
                </Link>
              ) : (
                <div key={stat.title}>{content}</div>
              );
            })}
          </div>
        </section>

        {/* Advanced Report */}
        <section className="mb-8 rounded-xl border border-border bg-surface p-5 shadow-sm sm:p-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
            <div>
              <h2 className="text-xl font-semibold text-text">Performance report</h2>
              <p className="mt-1 text-sm text-text-muted">Compare platform activity across a selected period.</p>
            </div>
            <div className="grid w-full grid-cols-1 gap-3 sm:grid-cols-2 xl:w-auto xl:grid-cols-4">
              <label className="text-xs font-medium text-text-muted">
                From
              <input
                type="date"
                value={reportFilters.start_date}
                onChange={(e) => setReportFilters((prev) => ({ ...prev, start_date: e.target.value }))}
                  className="mt-1 w-full rounded-lg border border-border px-3 py-2 text-sm text-text"
              />
              </label>
              <label className="text-xs font-medium text-text-muted">
                To
              <input
                type="date"
                value={reportFilters.end_date}
                onChange={(e) => setReportFilters((prev) => ({ ...prev, end_date: e.target.value }))}
                  className="mt-1 w-full rounded-lg border border-border px-3 py-2 text-sm text-text"
              />
              </label>
              <label className="text-xs font-medium text-text-muted">
                Group by
              <select
                value={reportFilters.group_by}
                onChange={(e) => setReportFilters((prev) => ({ ...prev, group_by: e.target.value }))}
                  className="mt-1 w-full rounded-lg border border-border px-3 py-2 text-sm text-text"
              >
                <option value="day">Daily</option>
                <option value="week">Weekly</option>
                <option value="month">Monthly</option>
              </select>
              </label>
              <button
                onClick={applyReportFilters}
                disabled={loadingReport}
                className="self-end rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-on-primary transition hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-50"
              >
                {loadingReport ? 'Updating…' : 'Update report'}
              </button>
            </div>
          </div>

          <div className="mb-6 grid grid-cols-1 gap-4 md:grid-cols-3">
            <div className="rounded-xl border border-border bg-bg p-4">
              <p className="text-sm text-text-muted">New Users</p>
              <div className="mt-2 flex items-end justify-between gap-3">
                <p className="text-2xl font-semibold tracking-tight text-text">{Number(reportKpis.current?.new_users || 0).toLocaleString()}</p>
                <span className={`rounded-full bg-surface px-2 py-1 text-xs font-medium ${growthClass(reportKpis.growth?.new_users)}`}>
                  {reportKpis.growth?.new_users ?? 0}% vs prior period
                </span>
              </div>
            </div>
            <div className="rounded-xl border border-border bg-bg p-4">
              <p className="text-sm text-text-muted">New Properties</p>
              <div className="mt-2 flex items-end justify-between gap-3">
                <p className="text-2xl font-semibold tracking-tight text-text">{Number(reportKpis.current?.new_properties || 0).toLocaleString()}</p>
                <span className={`rounded-full bg-surface px-2 py-1 text-xs font-medium ${growthClass(reportKpis.growth?.new_properties)}`}>
                  {reportKpis.growth?.new_properties ?? 0}% vs prior period
                </span>
              </div>
            </div>
            <div className="rounded-xl border border-border bg-bg p-4">
              <p className="text-sm text-text-muted">Completed payment revenue</p>
              <div className="mt-2 flex items-end justify-between gap-3">
                <p className="text-2xl font-semibold tracking-tight text-text">
                  ${(reportKpis.current?.revenue || 0).toLocaleString()}
                </p>
                <span className={`rounded-full bg-surface px-2 py-1 text-xs font-medium ${growthClass(reportKpis.growth?.revenue)}`}>
                  {reportKpis.growth?.revenue ?? 0}% vs prior period
                </span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
            <div className="rounded-xl border border-border p-4 xl:col-span-2">
              <h3 className="mb-3 text-sm font-semibold text-text">Activity trends</h3>
              {combinedTrendData.length > 0 ? (
                <ResponsiveContainer width="100%" height={260}>
                  <LineChart data={combinedTrendData}>
                    <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" />
                    <XAxis dataKey="bucket" stroke="var(--text-muted)" />
                    <YAxis stroke="var(--text-muted)" />
                    <Tooltip contentStyle={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--text)' }} labelStyle={{ color: 'var(--text)' }} itemStyle={{ color: 'var(--text)' }} />
                    <Legend wrapperStyle={{ color: 'var(--text-muted)' }} />
                    <Line type="monotone" dataKey="users" stroke="var(--primary)" name="Users" />
                    <Line type="monotone" dataKey="properties" stroke="var(--success)" name="Properties" />
                    <Line type="monotone" dataKey="messages" stroke="var(--warning)" name="Messages" />
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <p className="text-sm text-text-muted py-16 text-center">No trend data in selected period.</p>
              )}
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-1">
              <div className="rounded-xl border border-border p-4">
                <h3 className="mb-3 text-sm font-semibold text-text">Top locations</h3>
                {(advancedReport?.top_locations || []).length > 0 ? (
                  <div className="space-y-2">
                    {advancedReport.top_locations.slice(0, 5).map((location, index) => (
                      <div key={`${location.city}-${location.state}-${index}`} className="flex items-center justify-between gap-3 text-sm">
                        <span className="min-w-0 truncate text-text">{location.city}, {location.state}</span>
                        <span className="shrink-0 font-semibold tabular-nums text-text">{location.count}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="py-6 text-center text-sm text-text-muted">No location data for this period.</p>
                )}
              </div>

              <div className="rounded-xl border border-border p-4">
                <h3 className="mb-3 text-sm font-semibold text-text">Top agents</h3>
                {(advancedReport?.top_agents || []).length > 0 ? (
                  <div className="space-y-2">
                    {advancedReport.top_agents.slice(0, 5).map((agent) => (
                      <div key={agent.id} className="flex items-center justify-between gap-3 text-sm">
                        <span className="min-w-0 truncate text-text">{agent.name}</span>
                        <span className="shrink-0 font-semibold tabular-nums text-text">{agent.properties_count}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="py-6 text-center text-sm text-text-muted">No agent activity for this period.</p>
                )}
              </div>
            </div>
          </div>

          <div className="mt-5 rounded-xl border border-border p-4">
            <h3 className="mb-3 text-sm font-semibold text-text">Properties by type</h3>
              {(advancedReport?.properties_by_type || []).length > 0 ? (
                <ResponsiveContainer width="100%" height={220}>
                  <BarChart data={advancedReport.properties_by_type}>
                    <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" />
                    <XAxis dataKey="property_type" stroke="var(--text-muted)" />
                    <YAxis stroke="var(--text-muted)" />
                    <Tooltip contentStyle={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--text)' }} labelStyle={{ color: 'var(--text)' }} itemStyle={{ color: 'var(--text)' }} />
                    <Bar dataKey="count" fill="var(--primary)" />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <p className="py-12 text-center text-sm text-text-muted">No property type data for this period.</p>
              )}
          </div>
        </section>

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
          {/* Recent Properties */}
          <div className="bg-surface rounded-xl shadow-sm border border-border overflow-hidden">
            <div className="px-6 py-4 border-b border-border bg-bg">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold text-text">Recent Properties</h2>
                <Link
                  to="/admin/properties"
                  className="text-primary hover:text-primary text-sm font-medium"
                >
                  View All
                </Link>
              </div>
            </div>
            <div className="p-4 max-h-80 overflow-y-auto">
              {dashboardData?.recent_properties?.length === 0 ? (
                <p className="text-text-muted text-center py-8 text-sm">No properties yet</p>
              ) : (
                <div className="space-y-3">
                  {dashboardData?.recent_properties?.map((property) => (
                    <Link
                      key={property.id}
                      to={`/properties/${property.uuid || property.id}`}
                      className="block p-3 border border-border rounded-lg hover:border-primary hover:bg-primary-soft transition"
                    >
                      <div className="flex items-start gap-3">
                        <img
                          src={
                            property.primary_image?.image_url ||
                            property.primary_image?.thumbnail_url ||
                            DEFAULT_PROPERTY_IMAGE
                          }
                          alt={property.title}
                          className="w-14 h-14 object-cover rounded-lg flex-shrink-0"
                          onError={(e) => {
                            e.target.onerror = null;
                            e.target.src = DEFAULT_PROPERTY_IMAGE;
                          }}
                        />
                        <div className="flex-1 min-w-0">
                          <h3 className="font-medium text-text text-sm truncate">{property.title}</h3>
                          <p className="text-xs text-text-muted mt-0.5 truncate">
                            {property.city}, {property.state}
                          </p>
                          <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                            <span className="text-xs font-semibold text-primary">
                              ${property.price?.toLocaleString()}
                            </span>
                            {!property.is_approved && (
                              <span className="text-xs px-1.5 py-0.5 rounded bg-warning-soft text-warning">
                                Pending
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Recent Users */}
          <div className="bg-surface rounded-xl shadow-sm border border-border overflow-hidden">
            <div className="px-6 py-4 border-b border-border bg-bg">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold text-text">Recent Users</h2>
                <Link
                  to="/admin/users"
                  className="text-primary hover:text-primary text-sm font-medium"
                >
                  View All
                </Link>
              </div>
            </div>
            <div className="p-4 max-h-80 overflow-y-auto">
              {dashboardData?.recent_users?.length === 0 ? (
                <p className="text-text-muted text-center py-8 text-sm">No users yet</p>
              ) : (
                <div className="space-y-3">
                  {dashboardData?.recent_users?.map((user) => (
                    <Link
                      key={user.id}
                      to="/admin/users"
                      className="block p-3 border border-border rounded-lg hover:border-primary hover:bg-primary-soft transition"
                    >
                      <div className="flex items-start gap-3">
                        <div className="w-10 h-10 rounded-full bg-surface-2 flex items-center justify-center flex-shrink-0">
                          <UserCircleIcon className="h-6 w-6 text-text-muted" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-text text-sm truncate">{user.name}</p>
                          <p className="text-xs text-text-muted truncate">{user.email}</p>
                          <div className="flex items-center gap-1.5 mt-2 flex-wrap">
                            <span
                              className={`text-xs px-1.5 py-0.5 rounded ${
                                user.role === 'admin'
                                  ? 'bg-danger-soft text-danger'
                                  : user.role === 'agent'
                                  ? 'bg-primary-soft text-primary'
                                  : 'bg-surface-2 text-text'
                              }`}
                            >
                              {user.role}
                            </span>
                            {user.has_active_subscription && (
                              <span className="text-xs px-1.5 py-0.5 rounded bg-success-soft text-success flex items-center gap-0.5">
                                <CreditCardIcon className="h-3 w-3" />
                                {user.subscription_plan || 'Subscribed'}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Recent Subscriptions */}
          <div className="bg-surface rounded-xl shadow-sm border border-border overflow-hidden">
            <div className="px-6 py-4 border-b border-border bg-bg">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold text-text">Active Subscriptions</h2>
              </div>
            </div>
            <div className="p-4 max-h-80 overflow-y-auto">
              {dashboardData?.recent_subscriptions?.length === 0 ? (
                <p className="text-text-muted text-center py-8 text-sm">No active subscriptions</p>
              ) : (
                <div className="space-y-3">
                  {dashboardData?.recent_subscriptions?.map((sub) => (
                    <div
                      key={sub.id}
                      className="p-3 border border-border rounded-lg hover:border-primary hover:bg-primary-soft transition"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0 flex-1">
                          <p className="font-medium text-text text-sm truncate">{sub.user_name}</p>
                          <p className="text-xs text-text-muted truncate">{sub.user_email}</p>
                          <div className="flex items-center gap-1.5 mt-2 flex-wrap">
                            <span className="text-xs px-1.5 py-0.5 rounded bg-primary-soft text-primary">
                              {sub.plan}
                            </span>
                            <span
                              className={`text-xs px-1.5 py-0.5 rounded ${
                                sub.status === 'active'
                                  ? 'bg-success-soft text-success'
                                  : sub.status === 'trialing'
                                  ? 'bg-primary-soft text-primary'
                                  : 'bg-warning-soft text-warning'
                              }`}
                            >
                              {sub.status}
                            </span>
                            {sub.cancel_at_period_end && (
                              <span className="text-xs px-1.5 py-0.5 rounded bg-warning-soft text-warning">
                                Cancelling
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-8">
          {/* Users by Role Chart */}
          <div className="bg-surface rounded-lg shadow p-6">
            <h2 className="text-xl font-semibold text-text mb-4">Users by Role</h2>
            {dashboardData?.users_by_role && Object.keys(dashboardData.users_by_role).length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart
                  data={Object.entries(dashboardData.users_by_role).map(([role, count]) => ({
                    name: role.charAt(0).toUpperCase() + role.slice(1),
                    count,
                  }))}
                >
                  <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" />
                  <XAxis dataKey="name" stroke="var(--text-muted)" />
                  <YAxis stroke="var(--text-muted)" />
                  <Tooltip contentStyle={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--text)' }} labelStyle={{ color: 'var(--text)' }} itemStyle={{ color: 'var(--text)' }} />
                  <Bar dataKey="count" fill="var(--primary)" />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <p className="text-text-muted text-center py-12">No data available</p>
            )}
          </div>

          {/* Properties by Status Chart */}
          <div className="bg-surface rounded-lg shadow p-6">
            <h2 className="text-xl font-semibold text-text mb-4">Properties by Status</h2>
            {dashboardData?.properties_by_status && Object.keys(dashboardData.properties_by_status).length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart
                  data={Object.entries(dashboardData.properties_by_status).map(([status, count]) => ({
                    name: status.replace('_', ' ').replace(/\b\w/g, (l) => l.toUpperCase()),
                    count,
                  }))}
                >
                  <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" />
                  <XAxis dataKey="name" angle={-45} textAnchor="end" height={100} stroke="var(--text-muted)" />
                  <YAxis stroke="var(--text-muted)" />
                  <Tooltip contentStyle={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--text)' }} labelStyle={{ color: 'var(--text)' }} itemStyle={{ color: 'var(--text)' }} />
                  <Bar dataKey="count" fill="var(--success)" />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <p className="text-text-muted text-center py-12">No data available</p>
            )}
          </div>
        </div>

        {/* Popular Locations */}
        {dashboardData?.popular_locations && dashboardData.popular_locations.length > 0 && (
          <div className="bg-surface rounded-lg shadow p-6 mt-8">
            <h2 className="text-xl font-semibold text-text mb-4">Popular Locations</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
              {dashboardData.popular_locations.slice(0, 10).map((location, index) => (
                <div key={index} className="p-4 border border-border rounded-lg">
                  <p className="font-medium text-text">
                    {location.city}, {location.state}
                  </p>
                  <p className="text-sm text-text-muted mt-1">{location.count} properties</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
};

export default AdminDashboard;
