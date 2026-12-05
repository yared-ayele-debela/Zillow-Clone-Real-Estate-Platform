import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  PlusIcon,
  PencilIcon,
  TrashIcon,
  EyeIcon,
  ChartBarIcon,
} from '@heroicons/react/24/outline';
import { propertyService } from '../services/propertyService';
import paymentService from '../services/paymentService';
import AgentLayout from '../components/agent/AgentLayout';
import { DEFAULT_PROPERTY_IMAGE } from '../utils/defaultImages';
import { propertySlug } from '../utils/propertyRoute';

const MyProperties = () => {
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [limits, setLimits] = useState(null);
  const [filters, setFilters] = useState({
    status: '',
    is_approved: '',
    search: '',
  });
  const [pagination, setPagination] = useState({});

  const fetchProperties = useCallback(async (page = 1) => {
    try {
      setLoading(true);
      const params = { page };
      if (filters.status) params.status = filters.status;
      if (filters.is_approved !== '') params.is_approved = filters.is_approved;
      if (filters.search) params.search = filters.search;

      const data = await propertyService.getMyProperties(params);
      setProperties(data.data || []);
      setPagination({
        current_page: data.current_page,
        last_page: data.last_page,
        per_page: data.per_page,
        total: data.total,
      });
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load properties');
      console.error('Properties error:', err);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchProperties(1);
  }, [fetchProperties]);

  useEffect(() => {
    paymentService.checkSubscription().then((data) => setLimits(data?.limits || null)).catch(() => {});
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this property?')) {
      return;
    }

    try {
      await propertyService.deleteProperty(id);
      fetchProperties();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete property');
    }
  };

  const handleStatusChange = async (id, status) => {
    try {
      await propertyService.updateAvailability(id, status);
      fetchProperties();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update status');
    }
  };

  if (loading && properties.length === 0) {
    return (
      <AgentLayout>
        <div className="min-h-[calc(100vh-4rem)] bg-bg flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
            <p className="mt-4 text-text-muted">Loading properties...</p>
          </div>
        </div>
      </AgentLayout>
    );
  }

  return (
    <AgentLayout>
      <div className="min-h-[calc(100vh-4rem)] bg-bg">
        <div className="max-w-8xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-text">My Properties</h1>
            <p className="mt-2 text-text-muted">Manage your property listings</p>
            {limits?.max_listings != null && limits.max_listings > 0 && (
              <p className="text-sm text-text-muted mt-1">
                {limits.current_listings} / {limits.max_listings} active listings
              </p>
            )}
          </div>
          {limits?.can_add_listing !== false ? (
            <Link
              to="/properties/new"
              className="flex items-center gap-2 px-4 py-2 bg-primary text-on-primary rounded-md hover:bg-primary-hover"
            >
              <PlusIcon className="h-5 w-5" />
              Add New Property
            </Link>
          ) : (
            <Link
              to="/subscription"
              className="flex items-center gap-2 px-4 py-2 bg-warning-fill text-inverse rounded-md hover:bg-warning-fill"
            >
              <PlusIcon className="h-5 w-5" />
              Listing limit reached — Upgrade
            </Link>
          )}
        </div>

        {/* Filters */}
        <div className="bg-surface rounded-lg shadow p-6 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-text mb-1">Search</label>
              <input
                type="text"
                value={filters.search}
                onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                placeholder="Search properties..."
                className="w-full px-3 py-2 border border-border rounded-md"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-text mb-1">Status</label>
              <select
                value={filters.status}
                onChange={(e) => setFilters({ ...filters, status: e.target.value })}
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
              <label className="block text-sm font-medium text-text mb-1">Approval Status</label>
              <select
                value={filters.is_approved}
                onChange={(e) => setFilters({ ...filters, is_approved: e.target.value })}
                className="w-full px-3 py-2 border border-border rounded-md"
              >
                <option value="">All</option>
                <option value="true">Approved</option>
                <option value="false">Pending</option>
              </select>
            </div>
          </div>
        </div>

        {/* Properties List */}
        {error && (
          <div className="bg-danger-soft border border-danger text-danger px-4 py-3 rounded mb-6">
            {error}
          </div>
        )}

        {properties.length === 0 ? (
          <div className="bg-surface rounded-lg shadow p-12 text-center">
            <p className="text-text-muted mb-4">No properties found</p>
            {limits?.can_add_listing !== false ? (
              <Link
                to="/properties/new"
                className="inline-flex items-center gap-2 px-4 py-2 bg-primary text-on-primary rounded-md hover:bg-primary-hover"
              >
                <PlusIcon className="h-5 w-5" />
                Add Your First Property
              </Link>
            ) : (
              <Link
                to="/subscription"
                className="inline-flex items-center gap-2 px-4 py-2 bg-warning-fill text-inverse rounded-md hover:bg-warning-fill"
              >
                Upgrade to add properties
              </Link>
            )}
          </div>
        ) : (
          <div className="bg-surface rounded-lg shadow overflow-hidden">
            <table className="min-w-full divide-y divide-border">
              <thead className="bg-bg">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-text-muted uppercase tracking-wider">
                    Property
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-text-muted uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-text-muted uppercase tracking-wider">
                    Price
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-text-muted uppercase tracking-wider">
                    Views
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-text-muted uppercase tracking-wider">
                    Saves
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-text-muted uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-surface divide-y divide-border">
                {properties.map((property) => (
                  <tr key={property.id} className="hover:bg-bg">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <img
                          src={property.primary_image?.image_url || property.primary_image?.thumbnail_url || DEFAULT_PROPERTY_IMAGE}
                          alt={property.title}
                          className="h-12 w-12 object-cover rounded mr-4"
                          onError={(e) => {
                            e.target.onerror = null;
                            e.target.src = DEFAULT_PROPERTY_IMAGE;
                          }}
                        />
                        <div>
                          <Link
                            to={`/properties/${propertySlug(property)}`}
                            className="text-sm font-medium text-text hover:text-primary"
                          >
                            {property.title}
                          </Link>
                          <p className="text-sm text-text-muted">
                            {property.address}, {property.city}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex flex-col gap-1">
                        <span
                          className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                            property.status === 'for_sale'
                              ? 'bg-success-soft text-success'
                              : property.status === 'for_rent'
                              ? 'bg-primary-soft text-primary'
                              : property.status === 'sold'
                              ? 'bg-surface text-text'
                              : 'bg-warning-soft text-warning'
                          }`}
                        >
                          {property.status?.replace('_', ' ')}
                        </span>
                        {!property.is_approved && (
                          <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-warning-soft text-warning">
                            Pending Approval
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-text">
                      ${property.price?.toLocaleString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-text-muted">
                      {property.views || 0}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-text-muted">
                      {property.saves || 0}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex items-center gap-2">
                        <Link
                          to={`/properties/${propertySlug(property)}`}
                          className="text-primary hover:text-primary"
                          title="View"
                        >
                          <EyeIcon className="h-5 w-5" />
                        </Link>
                        <Link
                          to={`/properties/${property.id}/edit`}
                          className="text-text-muted hover:text-text"
                          title="Edit"
                        >
                          <PencilIcon className="h-5 w-5" />
                        </Link>
                        <Link
                          to={`/properties/${propertySlug(property)}/stats`}
                          className="text-primary hover:text-primary"
                          title="Stats"
                        >
                          <ChartBarIcon className="h-5 w-5" />
                        </Link>
                        <button
                          onClick={() => handleDelete(property.id)}
                          className="text-danger hover:text-danger"
                          title="Delete"
                        >
                          <TrashIcon className="h-5 w-5" />
                        </button>
                        <select
                          value={property.status}
                          onChange={(e) => handleStatusChange(property.id, e.target.value)}
                          className="text-xs border border-border rounded px-2 py-1"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <option value="for_sale">For Sale</option>
                          <option value="for_rent">For Rent</option>
                          <option value="sold">Sold</option>
                          <option value="off_market">Off Market</option>
                        </select>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {pagination.last_page > 1 && (
          <div className="mt-6 flex justify-center gap-2 flex-wrap">
            <button
              onClick={() => fetchProperties(pagination.current_page - 1)}
              disabled={pagination.current_page <= 1}
              className="px-4 py-2 border rounded disabled:opacity-50 disabled:cursor-not-allowed hover:bg-bg"
            >
              Previous
            </button>
            {Array.from({ length: pagination.last_page }, (_, i) => i + 1).map((page) => (
              <button
                key={page}
                onClick={() => fetchProperties(page)}
                className={`px-4 py-2 border rounded ${
                  pagination.current_page === page
                    ? 'bg-primary text-on-primary border-primary'
                    : 'hover:bg-bg'
                }`}
              >
                {page}
              </button>
            ))}
            <button
              onClick={() => fetchProperties(pagination.current_page + 1)}
              disabled={pagination.current_page >= pagination.last_page}
              className="px-4 py-2 border rounded disabled:opacity-50 disabled:cursor-not-allowed hover:bg-bg"
            >
              Next
            </button>
          </div>
        )}
        </div>
      </div>
    </AgentLayout>
  );
};

export default MyProperties;
