import { useEffect, useState } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeftIcon,
  EyeIcon,
  HeartIcon,
  EnvelopeIcon,
  StarIcon,
  ChartBarIcon,
} from '@heroicons/react/24/outline';
import { propertyService } from '../services/propertyService';
import AgentLayout from '../components/agent/AgentLayout';

const PropertyStats = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!id) return;
    let cancelled = false;
    setLoading(true);
    setError(null);
    propertyService
      .getPropertyStats(id)
      .then((res) => {
        if (!cancelled) setData(res);
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err.response?.data?.message || 'Failed to load property stats');
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => { cancelled = true; };
  }, [id]);

  if (loading) {
    return (
      <AgentLayout>
        <div className="min-h-[calc(100vh-4rem)] bg-bg flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto" />
            <p className="mt-4 text-text-muted">Loading stats...</p>
          </div>
        </div>
      </AgentLayout>
    );
  }

  if (error) {
    return (
      <AgentLayout>
        <div className="min-h-[calc(100vh-4rem)] bg-bg flex items-center justify-center">
          <div className="text-center max-w-md mx-auto px-4">
            <p className="text-danger mb-4">{error}</p>
            <div className="flex gap-3 justify-center">
              <button
                onClick={() => navigate(-1)}
                className="px-4 py-2 border border-border rounded-md text-text hover:bg-bg"
              >
                Go back
              </button>
              <Link
                to="/agent/properties"
                className="px-4 py-2 bg-primary text-on-primary rounded-md hover:bg-primary-hover"
              >
                My Properties
              </Link>
            </div>
          </div>
        </div>
      </AgentLayout>
    );
  }

  const views = data?.views || {};
  const saves = data?.saves || {};
  const rating = data?.rating || {};
  const inquiries = data?.inquiries ?? 0;

  const statCards = [
    {
      label: 'Total views',
      value: views.total ?? 0,
      icon: EyeIcon,
      sub: views.last_30_days != null ? `~${views.last_30_days} in last 30 days` : null,
    },
    {
      label: 'Saves (favorites)',
      value: saves.total ?? 0,
      icon: HeartIcon,
    },
    {
      label: 'Inquiries',
      value: inquiries,
      icon: EnvelopeIcon,
    },
    {
      label: 'Rating',
      value: rating.count > 0 ? `${Number(rating.average || 0).toFixed(1)} / 5` : '—',
      icon: StarIcon,
      sub: rating.count > 0 ? `${rating.count} reviews` : 'No reviews yet',
    },
  ];

  return (
    <AgentLayout>
      <div className="min-h-[calc(100vh-4rem)] bg-bg">
        <div className="max-w-8xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="mb-6 flex items-center gap-4">
            <Link
              to="/agent/properties"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-text-muted hover:text-text"
            >
              <ArrowLeftIcon className="h-4 w-4" />
              My Properties
            </Link>
            <span className="text-text-muted">/</span>
            <Link
              to={`/properties/${id}`}
              className="text-sm font-medium text-primary hover:text-primary"
            >
              View listing
            </Link>
          </div>

          <div className="bg-surface rounded-lg shadow border border-border overflow-hidden">
            <div className="px-6 py-4 border-b border-border flex items-center gap-3">
              <div className="p-2 rounded-lg bg-primary-soft">
                <ChartBarIcon className="h-6 w-6 text-primary" />
              </div>
              <div>
                <h1 className="text-xl font-semibold text-text">
                  Listing performance
                </h1>
                <p className="text-sm text-text-muted mt-0.5">
                  {data?.property_title || 'Property'}
                </p>
              </div>
            </div>

            <div className="p-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {statCards.map((card) => {
                  const Icon = card.icon;
                  return (
                    <div
                      key={card.label}
                      className="rounded-xl border border-border p-4 hover:border-primary hover:bg-primary-soft transition"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium text-text-muted">
                          {card.label}
                        </span>
                        <Icon className="h-5 w-5 text-text-muted" />
                      </div>
                      <p className="mt-2 text-2xl font-bold text-text">
                        {typeof card.value === 'number'
                          ? card.value.toLocaleString()
                          : card.value}
                      </p>
                      {card.sub && (
                        <p className="mt-1 text-xs text-text-muted">{card.sub}</p>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="mt-6 pt-6 border-t border-border">
                <p className="text-xs text-text-muted">
                  Views and saves reflect total engagement. Inquiries are messages
                  received for this listing. For detailed lead history, go to{' '}
                  <Link to="/agent/leads" className="text-primary hover:underline">
                    Leads
                  </Link>
                  .
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </AgentLayout>
  );
};

export default PropertyStats;
