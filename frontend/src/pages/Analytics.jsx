import { useEffect, useState } from 'react';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import dashboardService from '../services/dashboardService';
import { propertyService } from '../services/propertyService';
import AgentLayout from '../components/agent/AgentLayout';

const Analytics = () => {
  const [dashboardData, setDashboardData] = useState(null);
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [dashboard, propertiesData] = await Promise.all([
        dashboardService.getDashboard(),
        propertyService.getMyProperties({ per_page: 100 }),
      ]);
      setDashboardData(dashboard);
      setProperties(propertiesData.data || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load analytics');
      console.error('Analytics error:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <AgentLayout>
        <div className="min-h-[calc(100vh-4rem)] bg-bg flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
            <p className="mt-4 text-text-muted">Loading analytics...</p>
          </div>
        </div>
      </AgentLayout>
    );
  }

  if (error) {
    return (
      <AgentLayout>
        <div className="min-h-[calc(100vh-4rem)] bg-bg flex items-center justify-center">
          <div className="text-center">
            <p className="text-danger mb-4">{error}</p>
            <button
              onClick={fetchData}
              className="px-4 py-2 bg-primary text-on-primary rounded-md hover:bg-primary-hover"
            >
              Retry
            </button>
          </div>
        </div>
      </AgentLayout>
    );
  }

  // Prepare data for charts
  const performanceData = (dashboardData?.performance_data || []).map((prop) => ({
    name: prop.title?.substring(0, 20) + (prop.title?.length > 20 ? '...' : '') || 'Property',
    views: prop.views || 0,
    saves: prop.saves || 0,
  }));

  const statusDistribution = properties.reduce((acc, prop) => {
    acc[prop.status] = (acc[prop.status] || 0) + 1;
    return acc;
  }, {});

  const statusChartData = Object.entries(statusDistribution).map(([status, count]) => ({
    name: status.replace('_', ' '),
    count,
  }));

  return (
    <AgentLayout>
      <div className="min-h-[calc(100vh-4rem)] bg-bg">
        <div className="max-w-8xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-text">Analytics</h1>
          <p className="mt-2 text-text-muted">Track your property performance and insights</p>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-surface rounded-lg shadow p-6">
            <p className="text-sm font-medium text-text-muted">Total Views</p>
            <p className="text-3xl font-bold text-text mt-2">
              {dashboardData?.statistics?.total_views?.toLocaleString() || 0}
            </p>
          </div>
          <div className="bg-surface rounded-lg shadow p-6">
            <p className="text-sm font-medium text-text-muted">Total Saves</p>
            <p className="text-3xl font-bold text-text mt-2">
              {dashboardData?.statistics?.total_saves?.toLocaleString() || 0}
            </p>
          </div>
          <div className="bg-surface rounded-lg shadow p-6">
            <p className="text-sm font-medium text-text-muted">Total Inquiries</p>
            <p className="text-3xl font-bold text-text mt-2">
              {dashboardData?.statistics?.total_inquiries?.toLocaleString() || 0}
            </p>
          </div>
          <div className="bg-surface rounded-lg shadow p-6">
            <p className="text-sm font-medium text-text-muted">Active Listings</p>
            <p className="text-3xl font-bold text-text mt-2">
              {dashboardData?.statistics?.active_listings?.toLocaleString() || 0}
            </p>
          </div>
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* Property Performance Chart */}
          <div className="bg-surface rounded-lg shadow p-6">
            <h2 className="text-xl font-semibold text-text mb-4">Top Properties by Views</h2>
            {performanceData.length > 0 ? (
              <ResponsiveContainer width="100%" height={500}>
                <BarChart data={performanceData}>
                  <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" />
                  <XAxis dataKey="name" angle={-45} textAnchor="end" height={100} stroke="var(--text-muted)" />
                  <YAxis stroke="var(--text-muted)" />
                  <Tooltip contentStyle={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--text)' }} labelStyle={{ color: 'var(--text)' }} itemStyle={{ color: 'var(--text)' }} />
                  <Legend wrapperStyle={{ color: 'var(--text-muted)' }} />
                  <Bar dataKey="views" fill="var(--primary)" name="Views" />
                  <Bar dataKey="saves" fill="var(--success)" name="Saves" />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <p className="text-text-muted text-center py-12">No data available</p>
            )}
          </div>

          {/* Status Distribution */}
          <div className="bg-surface rounded-lg shadow p-6">
            <h2 className="text-xl font-semibold text-text mb-4">Status Distribution</h2>
            {statusChartData.length > 0 ? (
              <ResponsiveContainer width="100%" height={500}>
                <BarChart data={statusChartData}>
                  <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" />
                  <XAxis dataKey="name" stroke="var(--text-muted)" />
                  <YAxis stroke="var(--text-muted)" />
                  <Tooltip contentStyle={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--text)' }} labelStyle={{ color: 'var(--text)' }} itemStyle={{ color: 'var(--text)' }} />
                  <Bar dataKey="count" fill="var(--primary-hover)" />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <p className="text-text-muted text-center py-12">No data available</p>
            )}
          </div>
        </div>

        {/* Property Performance Table */}
        <div className="bg-surface rounded-lg shadow">
          <div className="p-6 border-b border-border">
            <h2 className="text-xl font-semibold text-text">Property Performance</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-border">
              <thead className="bg-bg">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-text-muted uppercase tracking-wider">
                    Property
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-text-muted uppercase tracking-wider">
                    Views
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-text-muted uppercase tracking-wider">
                    Saves
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-text-muted uppercase tracking-wider">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody className="bg-surface divide-y divide-border">
                {properties.slice(0, 10).map((property) => (
                  <tr key={property.id}>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-text">{property.title}</div>
                      <div className="text-sm text-text-muted">{property.address}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-text">
                      {property.views || 0}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-text">
                      {property.saves || 0}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span
                        className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                          property.status === 'for_sale'
                            ? 'bg-success-soft text-success'
                            : property.status === 'for_rent'
                            ? 'bg-primary-soft text-primary'
                            : 'bg-surface text-text'
                        }`}
                      >
                        {property.status?.replace('_', ' ')}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        </div>
      </div>
    </AgentLayout>
  );
};

export default Analytics;
