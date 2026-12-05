import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { CheckIcon, XMarkIcon, StarIcon } from '@heroicons/react/24/outline';
import adminService from '../services/adminService';
import AdminLayout from '../components/admin/AdminLayout';
import Pagination from '../components/common/Pagination';

const AdminProperties = () => {
  const [properties, setProperties] = useState([]);
  const [agents, setAgents] = useState([]);
  const [filters, setFilters] = useState({ status: '', is_approved: '', is_featured: '', search: '', user_id: '' });
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({});
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);

  const fetchProperties = useCallback(async (requestedPage = 1) => {
    try {
      setLoading(true);
      setLoadError(null);
      const params = { page: requestedPage };
      if (filters.status) params.status = filters.status;
      if (filters.is_approved !== '') params.is_approved = filters.is_approved;
      if (filters.is_featured !== '') params.is_featured = filters.is_featured;
      if (filters.search) params.search = filters.search;
      if (filters.user_id) params.user_id = filters.user_id;

      const data = await adminService.getProperties(params);
      const lastPage = Number(data.last_page) || 1;
      if (requestedPage > lastPage) {
        setPage(lastPage);
        return;
      }
      const rows = Array.isArray(data.data) ? data.data : [];
      setProperties(rows);
      setPagination({
        current_page: Number(data.current_page) || requestedPage,
        last_page: lastPage,
        per_page: Number(data.per_page) || 15,
        total: Number(data.total) || rows.length,
      });
    } catch (err) {
      console.error('Properties error:', err);
      setLoadError(err.response?.data?.message || 'Failed to load properties.');
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    const loadAgents = async () => {
      try {
        const data = await adminService.getUsers({ role: 'agent', per_page: 200 });
        const list = data.data ?? data;
        setAgents(Array.isArray(list) ? list : []);
      } catch (err) {
        console.error('Agents load error:', err);
      }
    };
    loadAgents();
  }, []);

  useEffect(() => {
    fetchProperties(page);
  }, [fetchProperties, page]);

  const updateFilter = (key, value) => {
    setFilters((current) => ({ ...current, [key]: value }));
    setPage(1);
  };

  const handleApprove = async (id) => {
    try {
      await adminService.approveProperty(id);
      await fetchProperties(page);
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to approve property');
    }
  };

  const handleReject = async (id) => {
    const reason = prompt('Enter rejection reason (optional):');
    try {
      await adminService.rejectProperty(id, reason);
      await fetchProperties(page);
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to reject property');
    }
  };

  const handleFeature = async (id) => {
    try {
      await adminService.featureProperty(id);
      await fetchProperties(page);
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update featured status');
    }
  };

  return (
    <AdminLayout>
      <div className="mx-auto max-w-8xl px-4 py-8 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-bold text-text mb-8">Property Management</h1>

        {/* Filters */}
        <div className="bg-surface rounded-lg shadow p-6 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
            <div>
              <label className="block text-sm font-medium text-text mb-1">Search</label>
              <input
                type="text"
                value={filters.search}
                onChange={(e) => updateFilter('search', e.target.value)}
                placeholder="Search properties..."
                className="w-full px-3 py-2 border border-border rounded-md"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-text mb-1">Agent</label>
              <select
                value={filters.user_id}
                onChange={(e) => updateFilter('user_id', e.target.value)}
                className="w-full px-3 py-2 border border-border rounded-md"
              >
                <option value="">All agents</option>
                {agents.map((u) => (
                  <option key={u.id} value={u.id}>{u.name} {u.email ? `(${u.email})` : ''}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-text mb-1">Status</label>
              <select
                value={filters.status}
                onChange={(e) => updateFilter('status', e.target.value)}
                className="w-full px-3 py-2 border border-border rounded-md"
              >
                <option value="">All Statuses</option>
                <option value="for_sale">For Sale</option>
                <option value="for_rent">For Rent</option>
                <option value="sold">Sold</option>
                <option value="off_market">Off Market</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-text mb-1">Approval</label>
              <select
                value={filters.is_approved}
                onChange={(e) => updateFilter('is_approved', e.target.value)}
                className="w-full px-3 py-2 border border-border rounded-md"
              >
                <option value="">All</option>
                <option value="true">Approved</option>
                <option value="false">Pending</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-text mb-1">Featured</label>
              <select
                value={filters.is_featured}
                onChange={(e) => updateFilter('is_featured', e.target.value)}
                className="w-full px-3 py-2 border border-border rounded-md"
              >
                <option value="">All</option>
                <option value="true">Featured</option>
                <option value="false">Not Featured</option>
              </select>
            </div>
          </div>
        </div>

        {/* Properties Table */}
        <div className="overflow-hidden rounded-xl border border-border bg-surface shadow-sm">
          {loadError && (
            <div role="alert" className="flex items-center justify-between gap-4 border-b border-danger bg-danger-soft px-6 py-3 text-sm text-danger">
              <span>{loadError}</span>
              <button type="button" onClick={() => fetchProperties(page)} className="font-semibold underline underline-offset-2">
                Retry
              </button>
            </div>
          )}
          <table className="min-w-full divide-y divide-border">
            <thead className="bg-bg">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-text-muted uppercase">Property</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-text-muted uppercase">Owner</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-text-muted uppercase">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-text-muted uppercase">Price</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-text-muted uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-surface divide-y divide-border">
              {loading ? (
                <tr>
                  <td colSpan="5" className="px-6 py-12 text-center text-sm text-text-muted">Loading properties…</td>
                </tr>
              ) : properties.length === 0 ? (
                <tr>
                  <td colSpan="5" className="px-6 py-12 text-center text-sm text-text-muted">No properties found for these filters.</td>
                </tr>
              ) : properties.map((property) => (
                <tr key={property.id}>
                  <td className="px-6 py-4">
                    <Link to={`/properties/${property.uuid || property.id}`} className="text-primary hover:text-primary">
                      {property.title}
                    </Link>
                    <p className="text-sm text-text-muted">{property.address}</p>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">{property.user?.name || 'N/A'}</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex flex-col gap-1">
                      <span
                        className={`inline-flex px-2 py-1 text-xs rounded ${
                          property.status === 'for_sale'
                            ? 'bg-success-soft text-success'
                            : property.status === 'for_rent'
                            ? 'bg-primary-soft text-primary'
                            : 'bg-surface-2 text-text'
                        }`}
                      >
                        {property.status?.replace('_', ' ')}
                      </span>
                      {!property.is_approved && (
                        <span className="inline-flex px-2 py-1 text-xs rounded bg-warning-soft text-warning">
                          Pending
                        </span>
                      )}
                      {property.is_featured && (
                        <span className="inline-flex px-2 py-1 text-xs rounded bg-primary-soft text-primary">
                          Featured
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">${property.price?.toLocaleString()}</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex gap-2">
                      {!property.is_approved && (
                        <>
                          <button
                            onClick={() => handleApprove(property.uuid || property.id)}
                            className="text-success hover:text-success"
                            title="Approve"
                          >
                            <CheckIcon className="h-5 w-5" />
                          </button>
                          <button
                            onClick={() => handleReject(property.id)}
                            className="text-danger hover:text-danger"
                            title="Reject"
                          >
                            <XMarkIcon className="h-5 w-5" />
                          </button>
                        </>
                      )}
                      <button
                        onClick={() => handleFeature(property.uuid || property.id)}
                        className={`${property.is_featured ? 'text-warning' : 'text-text-muted'} hover:text-warning`}
                        title="Feature"
                      >
                        <StarIcon className="h-5 w-5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!loading && !loadError && (
            <Pagination
              pagination={pagination}
              onPageChange={setPage}
              loading={loading}
              itemLabel="properties"
            />
          )}
        </div>
      </div>
    </AdminLayout>
  );
};

export default AdminProperties;
