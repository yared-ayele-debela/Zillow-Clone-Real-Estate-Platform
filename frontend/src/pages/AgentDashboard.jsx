import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  HomeIcon,
  EyeIcon,
  HeartIcon,
  EnvelopeIcon,
  PlusIcon,
  ChartBarIcon,
  InboxIcon,
  CreditCardIcon,
  CheckCircleIcon,
  ClockIcon,
} from '@heroicons/react/24/outline';
import dashboardService from '../services/dashboardService';
import AgentLayout from '../components/agent/AgentLayout';
import { DEFAULT_PROPERTY_IMAGE } from '../utils/defaultImages';

const AgentDashboard = () => {
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    try {
      setLoading(true);
      const data = await dashboardService.getDashboard();
      setDashboardData(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load dashboard');
      console.error('Dashboard error:', err);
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
            <p className="mt-4 text-text-muted">Loading dashboard...</p>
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
              onClick={fetchDashboard}
              className="px-4 py-2 bg-primary text-on-primary rounded-md hover:bg-primary-hover"
            >
              Retry
            </button>
          </div>
        </div>
      </AgentLayout>
    );
  }

  const stats = dashboardData?.statistics || {};
  const recentProperties = dashboardData?.recent_properties || [];
  const recentMessages = dashboardData?.recent_messages || [];
  const performanceData = dashboardData?.performance_data || [];
  const limits = dashboardData?.limits || {};
  const canAddListing = limits.can_add_listing !== false;

  const totalViews = stats.total_properties ? stats.total_views || 0 : 0;
  const avgViewsPerListing =
    stats.total_properties && stats.total_properties > 0
      ? totalViews / stats.total_properties
      : 0;

  const statCards = [
    {
      title: 'Total Properties',
      value: stats.total_properties || 0,
      icon: HomeIcon,
      color: 'bg-primary-soft',
      textColor: 'text-primary',
      link: '/agent/properties',
    },
    {
      title: 'Active Listings',
      value: stats.active_listings || 0,
      icon: HomeIcon,
      color: 'bg-success-soft',
      textColor: 'text-success',
      link: '/agent/properties?status=for_sale',
    },
    {
      title: 'Total Views',
      value: stats.total_views || 0,
      icon: EyeIcon,
      color: 'bg-surface-2',
      textColor: 'text-text-muted',
    },
    {
      title: 'Total Saves',
      value: stats.total_saves || 0,
      icon: HeartIcon,
      color: 'bg-danger-soft',
      textColor: 'text-danger',
    },
    {
      title: 'Inquiries',
      value: stats.total_inquiries || 0,
      icon: EnvelopeIcon,
      color: 'bg-warning-soft',
      textColor: 'text-warning',
      link: '/agent/leads',
    },
    {
      title: 'Unread Messages',
      value: stats.unread_messages || 0,
      icon: InboxIcon,
      color: 'bg-primary-soft',
      textColor: 'text-primary',
      link: '/agent/leads?is_read=false',
    },
  ];

  return (
    <AgentLayout>
      <div className="min-h-[calc(100vh-4rem)] bg-bg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-text">Agent Dashboard</h1>
          <p className="mt-2 text-text-muted">Welcome back! Here's an overview of your properties.</p>
        </div>

        {/* Quick Actions */}
        <div className="mb-8 flex flex-wrap gap-4">
          <Link
            to="/properties/new"
            className="flex items-center gap-2 px-4 py-2 bg-primary text-on-primary rounded-lg hover:bg-primary-hover transition-colors"
          >
            <PlusIcon className="h-5 w-5" />
            Add New Property
          </Link>
          <Link
            to="/agent/analytics"
            className="flex items-center gap-2 px-4 py-2 bg-surface border border-border text-text rounded-lg hover:bg-bg transition-colors"
          >
            <ChartBarIcon className="h-5 w-5" />
            View Analytics
          </Link>
          <Link
            to="/subscription"
            className="flex items-center gap-2 px-4 py-2 bg-surface border border-border text-text rounded-lg hover:bg-bg transition-colors"
          >
            <CreditCardIcon className="h-5 w-5" />
            Manage Subscription
          </Link>
        </div>

        {/* Subscription Card */}
        {dashboardData?.subscription && (
          <div className="mb-8 bg-gradient-to-br from-primary-soft to-primary-soft rounded-xl shadow-lg p-6 text-primary">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div className="flex items-start gap-4">
                <div className="p-3 bg-surface rounded-lg">
                  <CreditCardIcon className="h-8 w-8" />
                </div>
                <div>
                  <h2 className="text-xl font-semibold">Your Subscription</h2>
                  <p className="text-primary mt-1">
                    {dashboardData.subscription.plan_name} Plan
                    {dashboardData.subscription.plan_price != null && (
                      <span className="ml-1">— ${dashboardData.subscription.plan_price}/month</span>
                    )}
                  </p>
                  {limits.max_listings != null && limits.max_listings > 0 && (
                    <p className="text-primary text-sm mt-2">
                      Listings: {limits.current_listings} / {limits.max_listings}
                      {limits.max_featured_listings > 0 && (
                        <span className="ml-3">
                          Featured: {limits.current_featured_listings} / {limits.max_featured_listings}
                        </span>
                      )}
                    </p>
                  )}
                  <div className="flex flex-wrap items-center gap-3 mt-3">
                    <span
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${
                        dashboardData.subscription.is_active
                          ? dashboardData.subscription.cancel_at_period_end
                            ? 'bg-warning-fill text-inverse'
                            : 'bg-success-fill text-inverse'
                          : 'bg-surface'
                      }`}
                    >
                      {dashboardData.subscription.cancel_at_period_end ? (
                        <>
                          <ClockIcon className="h-3.5 w-3.5" />
                          Cancelling at period end
                        </>
                      ) : (
                        <>
                          <CheckCircleIcon className="h-3.5 w-3.5" />
                          {dashboardData.subscription.status || 'Active'}
                        </>
                      )}
                    </span>
                    {dashboardData.subscription.days_remaining != null && dashboardData.subscription.days_remaining > 0 && (
                      <span className="text-sm text-primary">
                        {dashboardData.subscription.days_remaining} days remaining
                      </span>
                    )}
                  </div>
                </div>
              </div>
              <Link
                to="/subscription"
                className="inline-flex items-center gap-2 px-4 py-2 bg-surface text-primary rounded-lg font-medium hover:bg-primary-soft transition-colors self-start"
              >
                Manage
              </Link>
            </div>
          </div>
        )}

        {!dashboardData?.subscription && (
          <div className="mb-8 bg-surface rounded-xl border border-border shadow-sm p-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div className="flex items-start gap-4">
                <div className="p-3 bg-surface-2 rounded-lg">
                  <CreditCardIcon className="h-8 w-8 text-text-muted" />
                </div>
                <div>
                  <h2 className="text-lg font-semibold text-text">No active subscription</h2>
                  <p className="text-text-muted mt-1">
                    Subscribe to unlock more features and reach more buyers.
                  </p>
                </div>
              </div>
              <Link
                to="/subscription"
                className="inline-flex items-center gap-2 px-4 py-2 bg-primary text-on-primary rounded-lg font-medium hover:bg-primary-hover transition-colors"
              >
                View Plans
              </Link>
            </div>
          </div>
        )}

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-5 mb-8">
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
                  <div className={`rounded-xl p-3 ${stat.color}`}>
                    <Icon className={`h-5 w-5 ${stat.textColor}`} />
                  </div>
                </div>
              </div>
            );

            if (stat.link) {
              return (
                <Link key={stat.title} to={stat.link} className="group rounded-xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary">
                  {content}
                </Link>
              );
            }

            return <div key={stat.title}>{content}</div>;
          })}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Recent Properties */}
          <div className="bg-surface rounded-lg shadow">
            <div className="p-6 border-b border-border">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-semibold text-text">Recent Properties</h2>
                <Link
                  to="/agent/properties"
                  className="text-primary hover:text-primary text-sm font-medium"
                >
                  View All
                </Link>
              </div>
            </div>
            <div className="p-6">
              {recentProperties.length === 0 ? (
                <p className="text-text-muted text-center py-8">No properties yet</p>
              ) : (
                <div className="space-y-4">
                  {recentProperties.map((property) => (
                    <Link
                      key={property.id}
                      to={`/properties/${property.uuid || property.id}`}
                      className="block p-4 border border-border rounded-lg hover:border-primary hover:bg-primary-soft transition"
                    >
                      <div className="flex items-start gap-4">
                        <img
                          src={property.primary_image?.image_url || property.primary_image?.thumbnail_url || DEFAULT_PROPERTY_IMAGE}
                          alt={property.title}
                          className="w-20 h-20 object-cover rounded"
                          onError={(e) => {
                            e.target.onerror = null;
                            e.target.src = DEFAULT_PROPERTY_IMAGE;
                          }}
                        />
                        <div className="flex-1">
                          <h3 className="font-medium text-text">{property.title}</h3>
                          <p className="text-sm text-text-muted mt-1">
                            {property.address}, {property.city}, {property.state}
                          </p>
                          <div className="flex items-center gap-4 mt-2">
                            <span className="text-sm font-semibold text-primary">
                              ${property.price?.toLocaleString()}
                            </span>
                            <span
                              className={`text-xs px-2 py-1 rounded ${
                                property.status === 'for_sale'
                                  ? 'bg-success-soft text-success'
                                  : property.status === 'for_rent'
                                  ? 'bg-primary-soft text-primary'
                                  : 'bg-surface text-text'
                              }`}
                            >
                              {property.status?.replace('_', ' ')}
                            </span>
                          </div>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Recent Messages */}
          <div className="bg-surface rounded-lg shadow">
            <div className="p-6 border-b border-border">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-semibold text-text">Recent Messages</h2>
                <Link
                  to="/agent/leads"
                  className="text-primary hover:text-primary text-sm font-medium"
                >
                  View All
                </Link>
              </div>
            </div>
            <div className="p-6">
              {recentMessages.length === 0 ? (
                <p className="text-text-muted text-center py-8">No messages yet</p>
              ) : (
                <div className="space-y-4">
                  {recentMessages.map((message) => (
                    <Link
                      key={message.id}
                      to={`/agent/leads/${message.id}`}
                      className={`block p-4 border rounded-lg hover:border-primary transition ${
                        !message.is_read ? 'border-primary bg-primary-soft' : 'border-border'
                      }`}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <p className="font-medium text-text">
                              {message.sender?.name || 'Unknown'}
                            </p>
                            {!message.is_read && (
                              <span className="w-2 h-2 bg-primary rounded-full"></span>
                            )}
                          </div>
                          {message.property && (
                            <p className="text-sm text-text-muted mt-1">
                              Re: {message.property.title}
                            </p>
                          )}
                          <p className="text-sm text-text-muted mt-2 line-clamp-2">
                            {message.message}
                          </p>
                        </div>
                        <span className="text-xs text-text-muted ml-4">
                          {new Date(message.created_at).toLocaleDateString()}
                        </span>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Listing performance */}
        <div className="mt-8 bg-surface rounded-lg shadow border border-border">
          <div className="p-6 border-b border-border flex items-center justify-between">
            <div>
              <h2 className="text-xl font-semibold text-text">Listing performance</h2>
              <p className="mt-1 text-sm text-text-muted">
                Views and saves by listing, compared to your average.
              </p>
            </div>
            {avgViewsPerListing > 0 && (
              <p className="text-xs text-text-muted">
                Avg views per listing:{' '}
                <span className="font-semibold text-text">
                  {Math.round(avgViewsPerListing).toLocaleString()}
                </span>
              </p>
            )}
          </div>

          <div className="p-6">
            {performanceData.length === 0 ? (
              <p className="text-sm text-text-muted">
                Once you have active listings with activity, you&apos;ll see per‑listing
                performance here.
              </p>
            ) : (
              <div className="space-y-4">
                {performanceData
                  .slice(0, 7)
                  .sort((a, b) => (b.views || 0) - (a.views || 0))
                  .map((item) => {
                    const views = item.views || 0;
                    const saves = item.saves || 0;
                    const maxViews =
                      performanceData.reduce(
                        (max, p) => (p.views && p.views > max ? p.views : max),
                        0,
                      ) || 1;
                    const viewsPercent = Math.min((views / maxViews) * 100, 100);
                    const savesPercent = Math.min((saves / maxViews) * 100, 100);
                    const deltaFromAvg =
                      avgViewsPerListing > 0
                        ? ((views - avgViewsPerListing) / avgViewsPerListing) * 100
                        : 0;
                    const deltaLabel =
                      avgViewsPerListing > 0
                        ? `${deltaFromAvg >= 0 ? '+' : ''}${Math.round(deltaFromAvg)}% vs your avg`
                        : 'No average yet';

                    return (
                      <div
                        key={item.id}
                        className="border border-border rounded-lg p-3 hover:border-primary hover:bg-primary-soft transition"
                      >
                        <div className="flex items-center justify-between gap-3 mb-2">
                          <p className="text-sm font-medium text-text line-clamp-1">
                            {item.title}
                          </p>
                          <p className="text-xs text-text-muted whitespace-nowrap">
                            {deltaLabel}
                          </p>
                        </div>
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between text-xs text-text-muted">
                            <span>Views</span>
                            <span className="font-medium text-text">
                              {views.toLocaleString()}
                            </span>
                          </div>
                          <div className="h-2 w-full rounded-full bg-surface-2 overflow-hidden">
                            <div
                              className="h-2 bg-primary rounded-full"
                              style={{ width: `${viewsPercent}%` }}
                            />
                          </div>
                          <div className="flex items-center justify-between text-xs text-text-muted mt-1">
                            <span>Saves</span>
                            <span className="font-medium text-text">
                              {saves.toLocaleString()}
                            </span>
                          </div>
                          <div className="h-1.5 w-full rounded-full bg-surface-2 overflow-hidden">
                            <div
                              className="h-1.5 bg-success-fill rounded-full"
                              style={{ width: `${savesPercent}%` }}
                            />
                          </div>
                        </div>
                      </div>
                    );
                  })}
              </div>
            )}
          </div>
        </div>
        </div>
      </div>
    </AgentLayout>
  );
};

export default AgentDashboard;
