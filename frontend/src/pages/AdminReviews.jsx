import { useEffect, useState, useCallback } from 'react';
import { CheckIcon, XMarkIcon } from '@heroicons/react/24/outline';
import adminService from '../services/adminService';
import AdminLayout from '../components/admin/AdminLayout';
import Pagination from '../components/common/Pagination';

const AdminReviews = () => {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({});
  const [page, setPage] = useState(1);
  const [loadError, setLoadError] = useState(null);
  const [properties, setProperties] = useState([]);
  const [filters, setFilters] = useState({
    status: 'pending',
    rating: '',
    property_id: '',
  });

  const fetchReviews = useCallback(async (requestedPage = 1) => {
    try {
      setLoading(true);
      setLoadError(null);
      const params = { page: requestedPage };
      if (filters.status) params.status = filters.status;
      if (filters.rating) params.rating = filters.rating;
      if (filters.property_id) params.property_id = filters.property_id;

      const data = await adminService.getPendingReviews(params);
      const rows = Array.isArray(data.data) ? data.data : [];
      setReviews(rows);
      setPagination({
        current_page: Number(data.current_page) || requestedPage,
        last_page: Number(data.last_page) || 1,
        per_page: Number(data.per_page) || 15,
        total: Number(data.total) || rows.length,
      });
    } catch (err) {
      console.error('Reviews error:', err);
      setLoadError(err.response?.data?.message || 'Failed to load reviews.');
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchReviews(page);
  }, [fetchReviews, page]);

  const updateFilter = (key, value) => {
    setFilters((current) => ({ ...current, [key]: value }));
    setPage(1);
  };

  const refreshAfterModeration = async (removesFromCurrentFilter) => {
    const nextPage = removesFromCurrentFilter && reviews.length === 1 && page > 1
      ? page - 1
      : page;
    if (nextPage !== page) {
      setPage(nextPage);
    } else {
      await fetchReviews(page);
    }
  };

  useEffect(() => {
    const load = async () => {
      try {
        const data = await adminService.getProperties({ per_page: 200 });
        const list = data.data ?? data;
        setProperties(Array.isArray(list) ? list : []);
      } catch (err) {
        console.error('Properties load error:', err);
      }
    };
    load();
  }, []);

  const handleApprove = async (id) => {
    try {
      await adminService.approveReview(id);
      await refreshAfterModeration(filters.status === 'pending');
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to approve review');
    }
  };

  const handleReject = async (id) => {
    if (!window.confirm('Are you sure you want to reject and delete this review?')) return;
    try {
      await adminService.rejectReview(id);
      await refreshAfterModeration(true);
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to reject review');
    }
  };

  return (
    <AdminLayout>
      <div className="mx-auto max-w-8xl px-4 py-8 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-bold text-text mb-8">Review Moderation</h1>

        {/* Filters */}
        <div className="bg-surface rounded-lg shadow p-6 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-text mb-1">Status</label>
              <select
                value={filters.status}
                onChange={(e) => updateFilter('status', e.target.value)}
                className="w-full px-3 py-2 border border-border rounded-md"
              >
                <option value="pending">Pending</option>
                <option value="approved">Approved</option>
                <option value="all">All</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-text mb-1">Rating</label>
              <select
                value={filters.rating}
                onChange={(e) => updateFilter('rating', e.target.value)}
                className="w-full px-3 py-2 border border-border rounded-md"
              >
                <option value="">All ratings</option>
                <option value="1">1 star</option>
                <option value="2">2 stars</option>
                <option value="3">3 stars</option>
                <option value="4">4 stars</option>
                <option value="5">5 stars</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-text mb-1">Property</label>
              <select
                value={filters.property_id}
                onChange={(e) => updateFilter('property_id', e.target.value)}
                className="w-full px-3 py-2 border border-border rounded-md"
              >
                <option value="">All properties</option>
                {properties.map((p) => (
                  <option key={p.id} value={p.id}>{p.title}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Reviews List */}
        <div className="overflow-hidden rounded-xl border border-border bg-surface shadow-sm">
          {loadError && (
            <div role="alert" className="flex items-center justify-between gap-4 border-b border-danger bg-danger-soft px-6 py-3 text-sm text-danger">
              <span>{loadError}</span>
              <button type="button" onClick={() => fetchReviews(page)} className="font-semibold underline underline-offset-2">
                Retry
              </button>
            </div>
          )}
          {loading ? (
            <div className="p-12 text-center">
              <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary mx-auto" />
              <p className="mt-4 text-text-muted">Loading reviews...</p>
            </div>
          ) : reviews.length === 0 ? (
            <div className="p-12 text-center">
              <p className="text-text-muted">No reviews match the selected filters</p>
            </div>
          ) : (
            <div className="divide-y divide-border">
              {reviews.map((review) => (
                <div key={review.id} className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-4 mb-2">
                        <p className="font-medium text-text">{review.user?.name || 'Unknown'}</p>
                        <div className="flex">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <span
                              key={star}
                              className={`text-lg ${
                                star <= review.rating ? 'text-warning' : 'text-text-muted'
                              }`}
                            >
                              ★
                            </span>
                          ))}
                        </div>
                        {review.property && (
                          <span className="text-sm text-primary">
                            Property: {review.property.title}
                          </span>
                        )}
                        {review.agent && (
                          <span className="text-sm text-primary">
                            Agent: {review.agent.name}
                          </span>
                        )}
                      </div>
                      {review.review && (
                        <p className="text-text mb-4 whitespace-pre-wrap">{review.review}</p>
                      )}
                      <p className="text-sm text-text-muted">
                        {new Date(review.created_at).toLocaleString()}
                      </p>
                    </div>
                    <div className="flex gap-2 ml-4">
                      {!review.is_approved && (
                        <>
                          <button
                            onClick={() => handleApprove(review.id)}
                            className="px-4 py-2 bg-success-fill text-inverse rounded-md hover:bg-success-fill flex items-center gap-2"
                          >
                            <CheckIcon className="h-5 w-5" />
                            Approve
                          </button>
                          <button
                            onClick={() => handleReject(review.id)}
                            className="px-4 py-2 bg-danger-fill text-inverse rounded-md hover:bg-danger-fill flex items-center gap-2"
                          >
                            <XMarkIcon className="h-5 w-5" />
                            Reject
                          </button>
                        </>
                      )}
                      {review.is_approved && (
                        <span className="px-3 py-1.5 text-sm font-medium text-success bg-success-soft rounded-md">
                          Approved
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
          {!loading && !loadError && (
            <Pagination
              pagination={pagination}
              onPageChange={setPage}
              loading={loading}
              itemLabel="reviews"
            />
          )}
        </div>
      </div>
    </AdminLayout>
  );
};

export default AdminReviews;
