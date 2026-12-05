import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowDownTrayIcon,
  BuildingOffice2Icon,
  ChatBubbleLeftRightIcon,
  CurrencyDollarIcon,
  UsersIcon,
} from '@heroicons/react/24/outline';
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import AdminLayout from '../components/admin/AdminLayout';
import adminService from '../services/adminService';

const REPORT_METRICS = [
  { key: 'new_users', label: 'New users', icon: UsersIcon, color: 'bg-primary-soft text-primary' },
  { key: 'new_properties', label: 'New properties', icon: BuildingOffice2Icon, color: 'bg-success-soft text-success' },
  { key: 'new_messages', label: 'New messages', icon: ChatBubbleLeftRightIcon, color: 'bg-warning-soft text-warning' },
  { key: 'revenue', label: 'Revenue', icon: CurrencyDollarIcon, color: 'bg-surface-2 text-text-muted', currency: true },
];

const getDefaultFilters = () => {
  const endDate = new Date();
  const startDate = new Date();
  startDate.setDate(endDate.getDate() - 29);

  return {
    start_date: startDate.toISOString().split('T')[0],
    end_date: endDate.toISOString().split('T')[0],
    group_by: 'day',
    top_locations: 10,
  };
};

const AdminReports = () => {
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState('');
  const [report, setReport] = useState(null);
  const [error, setError] = useState(null);
  const [filters, setFilters] = useState(getDefaultFilters);

  const fetchReport = useCallback(async (nextFilters) => {
    try {
      setLoading(true);
      setError(null);
      const data = await adminService.getAdvancedReport(nextFilters);
      setReport(data);
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Failed to generate report.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchReport(getDefaultFilters());
  }, [fetchReport]);

  const handleDownload = async (format) => {
    try {
      setDownloading(format);
      const blobData = await adminService.downloadAdvancedReport(filters, format);
      const blob = new Blob([blobData], {
        type: format === 'json' ? 'application/json' : format === 'txt' ? 'text/plain' : 'text/csv',
      });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      const dateTag = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
      link.href = url;
      link.setAttribute('download', `advanced_report_${dateTag}.${format}`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (downloadError) {
      setError(downloadError.response?.data?.message || `Failed to download ${format.toUpperCase()} report.`);
    } finally {
      setDownloading('');
    }
  };

  const topLocations = report?.top_locations || [];
  const topAgents = report?.top_agents || [];
  const current = report?.kpis?.current || {};
  const growth = report?.kpis?.growth || {};
  const trendData = useMemo(() => {
    const buckets = new Map();
    ['users', 'properties', 'messages'].forEach((metric) => {
      (report?.trends?.[metric] || []).forEach((item) => {
        const row = buckets.get(item.bucket) || {
          bucket: item.bucket,
          users: 0,
          properties: 0,
          messages: 0,
        };
        row[metric] = Number(item.count || 0);
        buckets.set(item.bucket, row);
      });
    });
    return Array.from(buckets.values()).sort((a, b) => a.bucket.localeCompare(b.bucket));
  }, [report]);

  const renderRanking = (items, label, valueKey, emptyMessage) => {
    const highestValue = Math.max(...items.map((item) => Number(item[valueKey] || 0)), 1);
    if (!items.length) {
      return (
        <p className="py-10 text-center text-sm text-text-muted">
          {!report && loading ? 'Loading ranking…' : emptyMessage}
        </p>
      );
    }

    return (
      <ol className="space-y-4">
        {items.slice(0, 5).map((item, index) => {
          const value = Number(item[valueKey] || 0);
          const title = label(item);
          return (
            <li key={item.id || `${title}-${index}`} className="flex items-center gap-3">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-surface-2 text-xs font-semibold text-text-muted">
                {index + 1}
              </span>
              <div className="min-w-0 flex-1">
                <div className="mb-1 flex items-center justify-between gap-3 text-sm">
                  <span className="truncate font-medium text-text">{title}</span>
                  <span className="shrink-0 font-semibold tabular-nums text-text">{value.toLocaleString()}</span>
                </div>
                <div className="h-1.5 overflow-hidden rounded-full bg-surface-2">
                  <div
                    className="h-full rounded-full bg-primary"
                    style={{ width: `${Math.min((value / highestValue) * 100, 100)}%` }}
                  />
                </div>
              </div>
            </li>
          );
        })}
      </ol>
    );
  };

  return (
    <AdminLayout>
      <main className="mx-auto max-w-8xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">
        <header className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-primary">Insights</p>
            <h1 className="mt-1 text-3xl font-bold tracking-tight text-text">Reports</h1>
            <p className="mt-2 max-w-2xl text-sm text-text-muted">
              Review platform activity, compare performance, and export the selected reporting period.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {['csv', 'json', 'txt'].map((format) => (
              <button
                key={format}
                type="button"
                onClick={() => handleDownload(format)}
                disabled={!report || loading || Boolean(downloading)}
                className={`inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-50 ${
                  format === 'csv'
                    ? 'border-primary bg-primary text-on-primary hover:bg-primary-hover'
                    : 'border-border bg-surface text-text hover:bg-surface-2'
                }`}
              >
                <ArrowDownTrayIcon className="h-4 w-4" />
                {downloading === format ? 'Exporting…' : format.toUpperCase()}
              </button>
            ))}
          </div>
        </header>

        <section aria-labelledby="report-filters-heading" className="rounded-xl border border-border bg-surface p-5 shadow-sm">
          <div className="mb-5">
            <h2 id="report-filters-heading" className="text-base font-semibold text-text">Report settings</h2>
            <p className="mt-1 text-sm text-text-muted">Choose the period and grouping used to generate this report.</p>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
            <label htmlFor="report-start-date" className="text-sm font-medium text-text">
              Start date
              <input
                id="report-start-date"
                type="date"
                value={filters.start_date}
                onChange={(event) => setFilters((previous) => ({ ...previous, start_date: event.target.value }))}
                className="mt-1.5 w-full rounded-lg border border-border px-3 py-2 text-sm"
              />
            </label>
            <label htmlFor="report-end-date" className="text-sm font-medium text-text">
              End date
              <input
                id="report-end-date"
                type="date"
                value={filters.end_date}
                onChange={(event) => setFilters((previous) => ({ ...previous, end_date: event.target.value }))}
                className="mt-1.5 w-full rounded-lg border border-border px-3 py-2 text-sm"
              />
            </label>
            <label htmlFor="report-group-by" className="text-sm font-medium text-text">
              Group by
              <select
                id="report-group-by"
                value={filters.group_by}
                onChange={(event) => setFilters((previous) => ({ ...previous, group_by: event.target.value }))}
                className="mt-1.5 w-full rounded-lg border border-border px-3 py-2 text-sm"
              >
                <option value="day">Daily</option>
                <option value="week">Weekly</option>
                <option value="month">Monthly</option>
              </select>
            </label>
            <label htmlFor="report-top-locations" className="text-sm font-medium text-text">
              Locations to rank
              <input
                id="report-top-locations"
                type="number"
                min="1"
                max="50"
                value={filters.top_locations}
                onChange={(event) => setFilters((previous) => ({
                  ...previous,
                  top_locations: Number(event.target.value) || 10,
                }))}
                className="mt-1.5 w-full rounded-lg border border-border px-3 py-2 text-sm"
              />
            </label>
            <button
              type="button"
              onClick={() => fetchReport(filters)}
              disabled={loading}
              className="self-end rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-on-primary transition hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? 'Generating…' : 'Generate report'}
            </button>
          </div>
        </section>

        {error && (
          <div role="alert" className="flex flex-col gap-3 rounded-xl border border-danger bg-danger-soft p-4 text-sm text-danger sm:flex-row sm:items-center sm:justify-between">
            <p>{error}</p>
            {!report && (
              <button type="button" onClick={() => fetchReport(filters)} className="font-semibold underline underline-offset-2">
                Try again
              </button>
            )}
          </div>
        )}

        <section aria-labelledby="report-summary-heading">
          <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
            <div>
              <h2 id="report-summary-heading" className="text-lg font-semibold text-text">Period summary</h2>
              <p className="mt-1 text-sm text-text-muted">
                {filters.start_date} – {filters.end_date} · grouped {filters.group_by}
              </p>
            </div>
            {loading && <span className="text-sm text-text-muted">Updating report…</span>}
          </div>
          {report ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {REPORT_METRICS.map((metric) => {
                const Icon = metric.icon;
                const value = Number(current[metric.key] || 0);
                const change = Number(growth[metric.key] || 0);
                const changeColor = change > 0 ? 'text-success' : change < 0 ? 'text-danger' : 'text-text-muted';
                return (
                  <article key={metric.key} className="rounded-xl border border-border bg-surface p-5 shadow-sm">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="text-sm font-medium text-text-muted">{metric.label}</p>
                        <p className="mt-3 text-2xl font-semibold tracking-tight text-text">
                          {metric.currency ? `$${value.toLocaleString()}` : value.toLocaleString()}
                        </p>
                      </div>
                      <span className={`rounded-xl p-2.5 ${metric.color}`}>
                        <Icon className="h-5 w-5" />
                      </span>
                    </div>
                    <p className={`mt-3 text-xs font-medium ${changeColor}`}>
                      {change > 0 ? '+' : ''}{change}% <span className="font-normal text-text-muted">vs prior period</span>
                    </p>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="rounded-xl border border-border bg-surface p-6 text-center text-sm text-text-muted">
              {loading ? 'Loading report metrics…' : 'Report metrics are unavailable.'}
            </div>
          )}
        </section>

        <section className="grid grid-cols-1 gap-5 xl:grid-cols-3">
          <article className="min-w-0 rounded-xl border border-border bg-surface p-5 shadow-sm xl:col-span-2">
            <div className="mb-4">
              <h2 className="text-base font-semibold text-text">Activity trends</h2>
              <p className="mt-1 text-sm text-text-muted">Users, properties, and messages over the selected period.</p>
            </div>
            {trendData.length ? (
              <ResponsiveContainer width="100%" height={320}>
                <LineChart data={trendData} margin={{ top: 8, right: 12, bottom: 4, left: 4 }}>
                  <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" />
                  <XAxis
                    dataKey="bucket"
                    stroke="var(--text-muted)"
                    tickMargin={8}
                    minTickGap={24}
                    tickFormatter={(value) => {
                      const date = new Date(value);
                      return Number.isNaN(date.getTime())
                        ? value
                        : date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
                    }}
                  />
                  <YAxis stroke="var(--text-muted)" allowDecimals={false} />
                  <Tooltip
                    contentStyle={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--text)' }}
                    labelStyle={{ color: 'var(--text)' }}
                    itemStyle={{ color: 'var(--text)' }}
                  />
                  <Legend wrapperStyle={{ color: 'var(--text-muted)', paddingTop: 12 }} />
                  <Line type="monotone" dataKey="users" name="Users" stroke="var(--primary)" strokeWidth={2} dot={false} activeDot={{ r: 4 }} />
                  <Line type="monotone" dataKey="properties" name="Properties" stroke="var(--success)" strokeWidth={2} dot={false} activeDot={{ r: 4 }} />
                  <Line type="monotone" dataKey="messages" name="Messages" stroke="var(--warning)" strokeWidth={2} dot={false} activeDot={{ r: 4 }} />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <p className="py-16 text-center text-sm text-text-muted">
                {!report && loading ? 'Loading activity trends…' : 'No activity data is available for this period.'}
              </p>
            )}
          </article>

          <article className="rounded-xl border border-border bg-surface p-5 shadow-sm">
            <div className="mb-5">
              <h2 className="text-base font-semibold text-text">Top agents</h2>
              <p className="mt-1 text-sm text-text-muted">Ranked by properties added.</p>
            </div>
            {renderRanking(topAgents, (agent) => agent.name, 'properties_count', 'No agent activity for this period.')}
          </article>
        </section>

        <section className="rounded-xl border border-border bg-surface p-5 shadow-sm">
          <div className="mb-5">
            <h2 className="text-base font-semibold text-text">Top locations</h2>
            <p className="mt-1 text-sm text-text-muted">Locations with the highest property activity.</p>
          </div>
          {renderRanking(
            topLocations,
            (location) => `${location.city}, ${location.state}`,
            'count',
            'No location data for this period.',
          )}
        </section>
      </main>
    </AdminLayout>
  );
};

export default AdminReports;
