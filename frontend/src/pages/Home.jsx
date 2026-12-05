import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  MagnifyingGlassIcon,
  MapPinIcon,
  HomeIcon,
  ArrowRightIcon,
  CurrencyDollarIcon,
  Squares2X2Icon,
  UserGroupIcon,
  ShieldCheckIcon,
} from '@heroicons/react/24/outline';
import { propertyService } from '../services/propertyService';
import { agentService } from '../services/agentService';
import { DEFAULT_PROPERTY_IMAGE } from '../utils/defaultImages';
import { propertySlug } from '../utils/propertyRoute';

const getAvatarUrl = (avatar) => {
  if (!avatar) return null;
  if (avatar.startsWith('http')) return avatar;
  return `${process.env.REACT_APP_API_URL?.replace('/api', '')}/storage/${avatar}`;
};

const PropertyCard = ({ property }) => {
  const primaryImage =
    property.images?.find((img) => img.is_primary) ?? property.images?.[0];
  const imageUrl = primaryImage
    ? `${process.env.REACT_APP_API_URL?.replace('/api', '')}/storage/${primaryImage.image_path}`
    : null;

  return (
    <Link
      to={`/properties/${propertySlug(property)}`}
      className="bg-surface rounded-xl border border-border shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all overflow-hidden"
    >
      <div className="h-44 bg-surface-2 relative">
        <img
          src={imageUrl || DEFAULT_PROPERTY_IMAGE}
          alt={property.title}
          className="w-full h-full object-cover"
          onError={(e) => {
            e.target.onerror = null;
            e.target.src = DEFAULT_PROPERTY_IMAGE;
          }}
        />
        <div className="absolute bottom-2 left-2 bg-overlay text-inverse text-xs px-2 py-1 rounded">
          {property.formatted_price || `$${Number(property.price).toLocaleString()}`}
        </div>
      </div>
      <div className="p-4">
        <h3 className="text-sm font-semibold text-text line-clamp-1">{property.title}</h3>
        <div className="mt-1 flex items-center text-xs text-text-muted">
          <MapPinIcon className="w-4 h-4 mr-1" />
          <span className="line-clamp-1">
            {property.city}, {property.state}
          </span>
        </div>
        <div className="mt-3 flex items-center gap-3 text-xs text-text-muted">
          {property.bedrooms != null && <span>{property.bedrooms} bd</span>}
          {property.bathrooms != null && <span>{property.bathrooms} ba</span>}
          {property.square_feet != null && (
            <span>{Number(property.square_feet).toLocaleString()} sqft</span>
          )}
        </div>
      </div>
    </Link>
  );
};

const Home = () => {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [propertyType, setPropertyType] = useState('');

  const { data: featuredData } = useQuery({
    queryKey: ['featuredProperties'],
    queryFn: () => propertyService.getProperties({ is_featured: 1, per_page: 6 }),
    staleTime: 5 * 60 * 1000,
  });

  const { data: newestData } = useQuery({
    queryKey: ['newestProperties'],
    queryFn: () =>
      propertyService.getProperties({
        per_page: 6,
        sort_by: 'created_at',
        sort_order: 'desc',
      }),
    staleTime: 5 * 60 * 1000,
  });

  const { data: agentsData } = useQuery({
    queryKey: ['homeAgents'],
    queryFn: () => agentService.getAgents({ per_page: 4 }),
    staleTime: 5 * 60 * 1000,
  });

  const featuredProperties = featuredData?.data || featuredData?.properties?.data || [];
  const newestProperties = newestData?.data || newestData?.properties?.data || [];
  const agents = agentsData?.data || [];

  const handleSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchQuery.trim()) params.set('search', searchQuery.trim());
    if (propertyType) params.set('property_type', propertyType);
    navigate(`/properties?${params.toString()}`);
  };

  return (
    <div className="min-h-screen bg-bg">
      {/* Simple hero with search */}
      <section className="bg-primary text-on-primary">
        <div className="max-w-6xl mx-auto px-4 py-16 sm:py-20">
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold">
            Find your next home.
          </h1>
          <p className="mt-4 max-w-xl text-primary">
            Search properties by city, neighborhood, or address and quickly see the ones that match
            your budget and needs.
          </p>

          <form onSubmit={handleSearch} className="mt-8 bg-surface rounded-xl shadow p-2 flex flex-col sm:flex-row gap-2 sm:gap-0">
            <div className="flex items-center flex-1 px-3 py-2">
              <MapPinIcon className="w-5 h-5 text-text-muted mr-2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="City, neighborhood, or address"
                className="w-full border-0 outline-none text-text placeholder-text-muted text-sm sm:text-base"
              />
            </div>
            <div className="h-px bg-surface-2 sm:h-auto sm:w-px sm:bg-surface-2" />
            <div className="flex items-center sm:w-48 px-3 py-2 border-t sm:border-t-0 sm:border-l border-border">
              <HomeIcon className="w-5 h-5 text-text-muted mr-2" />
              <select
                value={propertyType}
                onChange={(e) => setPropertyType(e.target.value)}
                className="w-full border-0 bg-transparent text-text text-sm sm:text-base outline-none"
              >
                <option value="">All types</option>
                <option value="house">House</option>
                <option value="apartment">Apartment</option>
                <option value="condo">Condo</option>
                <option value="villa">Villa</option>
                <option value="townhouse">Townhouse</option>
                <option value="commercial">Commercial</option>
              </select>
            </div>
            <button
              type="submit"
              className="flex items-center justify-center gap-2 bg-primary hover:bg-primary-hover text-on-primary font-semibold px-4 py-2 rounded-lg sm:ml-2 text-sm sm:text-base"
            >
              <MagnifyingGlassIcon className="w-5 h-5" />
              <span>Search</span>
            </button>
          </form>

          <div className="mt-4 flex flex-wrap items-center gap-2 text-xs sm:text-sm">
            <span className="text-primary">Quick search:</span>
            {['New York', 'Los Angeles', 'Miami', 'San Francisco', 'Chicago'].map((city) => (
              <button
                key={city}
                onClick={() => navigate(`/properties?search=${encodeURIComponent(city)}`)}
                className="px-3 py-1 rounded-full bg-primary hover:bg-primary-hover text-on-primary"
                type="button"
              >
                {city}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Simple featured properties grid */}
      <section className="py-10 sm:py-12">
        <div className="max-w-6xl mx-auto px-4">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl sm:text-2xl font-semibold text-text">
              Featured properties
            </h2>
            <Link
              to="/properties?is_featured=1"
              className="inline-flex items-center text-sm text-primary hover:text-primary"
            >
              View all
              <ArrowRightIcon className="w-4 h-4 ml-1" />
            </Link>
          </div>

          {featuredProperties.length === 0 ? (
            <p className="text-text-muted text-sm">
              No featured properties yet. Check back soon or browse all listings.
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {featuredProperties.map((property) => (
                <PropertyCard key={property.id} property={property} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* New listings */}
      {newestProperties.length > 0 && (
        <section className="py-10 sm:py-12 bg-surface border-t border-border">
          <div className="max-w-6xl mx-auto px-4">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl sm:text-2xl font-semibold text-text">
                New listings
              </h2>
              <Link
                to="/properties?sort_by=created_at&sort_order=desc"
                className="inline-flex items-center text-sm text-primary hover:text-primary"
              >
                View all
                <ArrowRightIcon className="w-4 h-4 ml-1" />
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {newestProperties.map((property) => (
                <PropertyCard key={property.id} property={property} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* How we help / Tools */}
      <section className="py-10 sm:py-12">
        <div className="max-w-6xl mx-auto px-4">
          <h2 className="text-xl sm:text-2xl font-semibold text-text mb-6">
            How we help
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            <Link
              to="/mortgage-calculator"
              className="group flex flex-col sm:flex-row sm:items-center gap-4 p-5 bg-surface rounded-xl border border-border shadow-sm hover:shadow-md hover:border-primary transition-all"
            >
              <div className="flex-shrink-0 w-12 h-12 rounded-xl bg-primary-soft text-primary flex items-center justify-center group-hover:bg-primary-hover group-hover:text-on-primary transition-colors">
                <CurrencyDollarIcon className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-semibold text-text group-hover:text-primary">
                  Affordability calculator
                </h3>
                <p className="text-sm text-text-muted mt-0.5">
                  See how much you can afford and estimate monthly payments.
                </p>
              </div>
            </Link>
            <Link
              to="/compare"
              className="group flex flex-col sm:flex-row sm:items-center gap-4 p-5 bg-surface rounded-xl border border-border shadow-sm hover:shadow-md hover:border-primary transition-all"
            >
              <div className="flex-shrink-0 w-12 h-12 rounded-xl bg-primary-soft text-primary flex items-center justify-center group-hover:bg-primary-hover group-hover:text-on-primary transition-colors">
                <Squares2X2Icon className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-semibold text-text group-hover:text-primary">
                  Compare homes
                </h3>
                <p className="text-sm text-text-muted mt-0.5">
                  Side-by-side comparison of price, beds, baths, and more.
                </p>
              </div>
            </Link>
            <Link
              to="/agents"
              className="group flex flex-col sm:flex-row sm:items-center gap-4 p-5 bg-surface rounded-xl border border-border shadow-sm hover:shadow-md hover:border-primary transition-all"
            >
              <div className="flex-shrink-0 w-12 h-12 rounded-xl bg-primary-soft text-primary flex items-center justify-center group-hover:bg-primary-hover group-hover:text-on-primary transition-colors">
                <UserGroupIcon className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-semibold text-text group-hover:text-primary">
                  Find an agent
                </h3>
                <p className="text-sm text-text-muted mt-0.5">
                  Browse verified agents and view their listings.
                </p>
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* Featured agents */}
      {agents.length > 0 && (
        <section className="py-10 sm:py-12 bg-surface border-t border-border">
          <div className="max-w-6xl mx-auto px-4">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl sm:text-2xl font-semibold text-text">
                Meet our agents
              </h2>
              <Link
                to="/agents"
                className="inline-flex items-center text-sm text-primary hover:text-primary"
              >
                View all agents
                <ArrowRightIcon className="w-4 h-4 ml-1" />
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {agents.map((agent) => {
                const avatarUrl = getAvatarUrl(agent.avatar);
                return (
                  <Link
                    key={agent.id}
                    to={`/agents/${agent.id}`}
                    className="flex flex-col items-center text-center p-5 bg-bg rounded-xl border border-border hover:shadow-md hover:border-primary transition-all group"
                  >
                    <div className="w-16 h-16 rounded-full bg-surface overflow-hidden flex items-center justify-center text-xl font-bold text-text-muted ring-2 ring-border shadow-sm mb-3">
                      {avatarUrl ? (
                        <img
                          src={avatarUrl}
                          alt={agent.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        (agent.name || 'A').charAt(0).toUpperCase()
                      )}
                    </div>
                    <div className="flex flex-wrap items-center justify-center gap-1.5">
                      <h3 className="text-sm font-semibold text-text group-hover:text-primary">
                        {agent.name}
                      </h3>
                      {agent.is_verified && (
                        <ShieldCheckIcon className="w-4 h-4 text-success" aria-label="Verified" />
                      )}
                    </div>
                    {agent.company_name && (
                      <p className="mt-0.5 text-xs text-primary font-medium">{agent.company_name}</p>
                    )}
                    <p className="mt-1 text-xs text-text-muted">
                      {agent.approved_properties_count ?? 0} listing
                      {(agent.approved_properties_count ?? 0) !== 1 ? 's' : ''}
                    </p>
                    <span className="mt-2 text-xs font-medium text-primary group-hover:underline">
                      View profile →
                    </span>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>
      )}
    </div>
  );
};

export default Home;