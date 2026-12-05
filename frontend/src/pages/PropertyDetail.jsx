import { useEffect, useState, useCallback } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  MapPinIcon,
  HomeIcon,
  CalendarIcon,
  Square3Stack3DIcon,
  PlayCircleIcon,
  PhotoIcon,
  BellAlertIcon,
} from '@heroicons/react/24/outline';
import { HeartIcon as HeartIconSolid } from '@heroicons/react/24/solid';
import usePropertyStore from '../store/propertyStore';
import useAuthStore from '../store/authStore';
import ImageGallery from '../components/property/ImageGallery';
import PriceHistoryChart from '../components/property/PriceHistoryChart';
import NearbyProperties from '../components/property/NearbyProperties';
import ShareButtons from '../components/property/ShareButtons';
import RatingSummary from '../components/review/RatingSummary';
import ReviewsDisplay from '../components/review/ReviewsDisplay';
import ReviewForm from '../components/review/ReviewForm';
import ContactForm from '../components/message/ContactForm';
import TourRequestForm from '../components/message/TourRequestForm';
import MapSearch from '../components/search/MapSearch';
import SaveSearchModal from '../components/search/SaveSearchModal';
import { propertySlug } from '../utils/propertyRoute';

/** Build saved-search filters from current property (similar type, area, price ±20%). */
function buildSimilarFilters(property) {
  if (!property) return {};
  const price = Number(property.price);
  const minPrice = Math.max(0, Math.floor(price * 0.8));
  const maxPrice = Math.ceil(price * 1.2);
  const filters = {
    property_type: property.property_type || '',
    status: property.status || '',
    min_price: String(minPrice),
    max_price: String(maxPrice),
  };
  if (property.city) filters.city = property.city;
  if (property.state) filters.state = property.state;
  if (property.zip_code) filters.zip_code = property.zip_code;
  if (property.bedrooms != null && property.bedrooms !== '') filters.bedrooms = String(property.bedrooms);
  if (property.bathrooms != null && property.bathrooms !== '') filters.bathrooms = String(property.bathrooms);
  if (property.latitude != null && property.longitude != null) {
    filters.latitude = String(property.latitude);
    filters.longitude = String(property.longitude);
    filters.radius = '10'; // miles
  }
  return filters;
}

const PropertyDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { currentProperty, fetchProperty, isLoading, error } = usePropertyStore();
  const { user, isAuthenticated } = useAuthStore();
  const [propertyData, setPropertyData] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [reviewSummary, setReviewSummary] = useState(null);
  const [reviewPagination, setReviewPagination] = useState(null);
  const [showContactForm, setShowContactForm] = useState(false);
  const [showTourRequestForm, setShowTourRequestForm] = useState(false);
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [showNotifySimilarModal, setShowNotifySimilarModal] = useState(false);
  const [notifySimilarSuccess, setNotifySimilarSuccess] = useState(false);

  const fetchReviews = useCallback(async (page = 1) => {
    if (!id) return;
    
    try {
      const { reviewService } = await import('../services/reviewService');
      const response = await reviewService.getReviews({
        property_id: id,
        approved_only: true,
        page,
      });
      
      // Handle paginated response - Laravel pagination returns data in 'data' property
      const reviewsData = response.reviews?.data || response.reviews || [];
      const paginationData = response.reviews || {};
      
      setReviews(Array.isArray(reviewsData) ? reviewsData : []);
      setReviewSummary(response.summary || null);
      setReviewPagination(paginationData);
      
      console.log('Full reviews response:', response);
      console.log('Reviews data array:', reviewsData);
      console.log('Reviews count:', reviewsData.length);
      console.log('Review summary:', response.summary);
    } catch (error) {
      console.error('Failed to fetch reviews:', error);
      console.error('Error details:', error.response?.data);
      // Set empty arrays on error
      setReviews([]);
      setReviewSummary(null);
      setReviewPagination(null);
    }
  }, [id]);

  useEffect(() => {
    if (id) {
      fetchProperty(id).then((data) => {
        setPropertyData(data);
      });
      fetchReviews();
    }
  }, [id, fetchProperty, fetchReviews]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (error || !currentProperty) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="bg-danger-soft border border-danger text-danger px-4 py-3 rounded">
          {error || 'Property not found'}
        </div>
        <Link to="/properties" className="mt-4 text-primary hover:text-primary">
          ← Back to Properties
        </Link>
      </div>
    );
  }

  const property = currentProperty;
  const priceHistory = propertyData?.price_history || [];
  const nearbyProperties = propertyData?.nearby_properties || [];
  const similarProperties = propertyData?.similar_properties || [];
  const stats = propertyData?.stats || {};
  const neighborhood = propertyData?.neighborhood || null;


  const isOwner = isAuthenticated && user?.id === property.user_id;

  return (
    <div className="min-h-screen bg-bg">
      {/* Header */}
      <div className="bg-surface border-b">
        <div className="container mx-auto px-4 py-4">
          <Link
            to="/properties"
            className="text-primary hover:text-primary inline-flex items-center"
          >
            ← Back to Properties
          </Link>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        {/* Image Gallery */}
        <div className="mb-8">
          <ImageGallery images={property.images || []} propertyTitle={property.title} />
          {property.is_featured && (
            <div className="mt-2">
              <span className="inline-block bg-warning-fill text-inverse px-3 py-1 rounded text-sm font-semibold">
                Featured Property
              </span>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Title and Price */}
            <div className="bg-surface rounded-lg shadow p-6">
              <h1 className="text-3xl font-bold text-text mb-2">{property.title}</h1>
              <div className="flex items-center text-text-muted mb-4">
                <MapPinIcon className="w-5 h-5 mr-2" />
                <span>
                  {property.address}, {property.city}, {property.state} {property.zip_code}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-4xl font-bold text-primary">
                  {property.formatted_price || `$${Number(property.price).toLocaleString()}`}
                </span>
                <div className="flex gap-2">
                  <span className="px-3 py-1 bg-surface text-text rounded text-sm capitalize">
                    {property.status.replace('_', ' ')}
                  </span>
                  <span className="px-3 py-1 bg-primary-soft text-primary rounded text-sm capitalize">
                    {property.property_type}
                  </span>
                </div>
              </div>
            </div>

            {/* Description */}
            <div className="bg-surface rounded-lg shadow p-6">
              <h2 className="text-xl font-semibold mb-4">Description</h2>
              <p className="text-text whitespace-pre-line">{property.description}</p>
            </div>

            {/* Virtual Tour & Media */}
            {(property.virtual_tour_url || property.video_tour_url) && (
              <div className="bg-surface rounded-lg shadow p-6">
                <h2 className="text-xl font-semibold mb-4">Virtual Tour &amp; Media</h2>
                <div className="space-y-4">
                  {property.virtual_tour_url && (
                    <div>
                      <div className="flex items-center mb-2">
                        <PlayCircleIcon className="w-5 h-5 text-primary mr-2" />
                        <span className="text-sm font-medium text-text">
                          Interactive 3D / 360° Tour
                        </span>
                      </div>
                      <div className="aspect-video w-full rounded-lg overflow-hidden border border-border bg-surface-2">
                        <iframe
                          src={property.virtual_tour_url}
                          title="Virtual Tour"
                          className="w-full h-full border-0"
                          allow="xr-spatial-tracking; accelerometer; gyroscope; autoplay; fullscreen"
                          loading="lazy"
                        />
                      </div>
                    </div>
                  )}
                  {property.video_tour_url && (
                    <div>
                      <div className="flex items-center mb-2">
                        <PhotoIcon className="w-5 h-5 text-primary mr-2" />
                        <span className="text-sm font-medium text-text">
                          Video Tour
                        </span>
                      </div>
                      <a
                        href={property.video_tour_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center px-4 py-2 rounded-md text-sm font-medium text-primary border border-primary hover:bg-primary-soft"
                      >
                        <PlayCircleIcon className="w-4 h-4 mr-2" />
                        Open video tour in new tab
                      </a>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Property Details */}
            <div className="bg-surface rounded-lg shadow p-6">
              <h2 className="text-xl font-semibold mb-4">Property Details</h2>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                {property.bedrooms && (
                  <div>
                    <div className="flex items-center text-text-muted mb-1">
                      <HomeIcon className="w-5 h-5 mr-2" />
                      <span className="text-sm">Bedrooms</span>
                    </div>
                    <p className="text-2xl font-semibold">{property.bedrooms}</p>
                  </div>
                )}
                {property.bathrooms && (
                  <div>
                    <div className="flex items-center text-text-muted mb-1">
                      <Square3Stack3DIcon className="w-5 h-5 mr-2" />
                      <span className="text-sm">Bathrooms</span>
                    </div>
                    <p className="text-2xl font-semibold">{property.bathrooms}</p>
                  </div>
                )}
                {property.square_feet && (
                  <div>
                    <div className="flex items-center text-text-muted mb-1">
                      <Square3Stack3DIcon className="w-5 h-5 mr-2" />
                      <span className="text-sm">Square Feet</span>
                    </div>
                    <p className="text-2xl font-semibold">
                      {Number(property.square_feet).toLocaleString()}
                    </p>
                  </div>
                )}
                {property.year_built && (
                  <div>
                    <div className="flex items-center text-text-muted mb-1">
                      <CalendarIcon className="w-5 h-5 mr-2" />
                      <span className="text-sm">Year Built</span>
                    </div>
                    <p className="text-2xl font-semibold">{property.year_built}</p>
                  </div>
                )}
              </div>
              {property.lot_size && (
                <div className="mt-4 pt-4 border-t">
                  <span className="text-sm text-text-muted">Lot Size: </span>
                  <span className="font-semibold">
                    {Number(property.lot_size).toLocaleString()} sq ft
                  </span>
                </div>
              )}
            </div>

            {/* Amenities */}
            {property.amenities && property.amenities.length > 0 && (
              <div className="bg-surface rounded-lg shadow p-6">
                <h2 className="text-xl font-semibold mb-4">Amenities</h2>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  {property.amenities.map((amenity) => (
                    <div
                      key={amenity.id}
                      className="flex items-center p-2 bg-bg rounded"
                    >
                      <span className="text-sm text-text">{amenity.name}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Neighborhood & Schools */}
            {neighborhood && (neighborhood.schools || []).length > 0 && (
              <div className="bg-surface rounded-lg shadow p-6">
                <h2 className="text-xl font-semibold mb-4">Neighborhood &amp; Schools</h2>
                <p className="text-sm text-text-muted mb-4">
                  Nearby schools and education options based on this property&apos;s location.
                </p>
                <div className="space-y-3">
                  {neighborhood.schools.slice(0, 5).map((school, idx) => (
                    <div
                      key={`${school.name}-${idx}`}
                      className="flex items-start justify-between border border-border rounded-lg px-3 py-2"
                    >
                      <div>
                        <p className="text-sm font-semibold text-text">
                          {school.name}
                        </p>
                        {school.address && (
                          <p className="text-xs text-text-muted">{school.address}</p>
                        )}
                        <p className="text-[11px] text-text-muted mt-0.5">
                          {(school.categories || []).join(', ')}
                        </p>
                      </div>
                      {school.distance_m != null && (
                        <span className="ml-3 text-xs text-text-muted whitespace-nowrap">
                          {(school.distance_m / 1000).toFixed(1)} km
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Price History Chart */}
            {priceHistory.length > 0 && (
              <PriceHistoryChart priceHistory={priceHistory} />
            )}

            {/* Map */}
            {property.latitude && property.longitude && (
              <div className="bg-surface rounded-lg shadow p-6">
                <h2 className="text-xl font-semibold mb-4">Location</h2>
                <div className="h-64 rounded overflow-hidden">
                  <MapSearch
                    properties={[property]}
                    onPropertyClick={(clickedProperty) =>
                      navigate(`/properties/${propertySlug(clickedProperty)}`)
                    }
                    enableBoundsFilter={false}
                    heightClass="h-64"
                  />
                </div>
              </div>
            )}

            {/* Nearby Properties */}
            {nearbyProperties.length > 0 && (
              <NearbyProperties properties={nearbyProperties} title="Nearby Properties" />
            )}

            {/* Similar Properties */}
            {similarProperties.length > 0 && (
              <NearbyProperties properties={similarProperties} title="Similar Properties" />
            )}

            {/* Notify when similar listings appear */}
            <div className="bg-surface rounded-lg shadow p-6">
              <h2 className="text-xl font-semibold mb-2 flex items-center gap-2">
                <BellAlertIcon className="h-6 w-6 text-primary" />
                Get notified when similar listings appear
              </h2>
              <p className="text-text-muted text-sm mb-4">
                We&apos;ll email you when new properties match this listing&apos;s area, type, and price range.
              </p>
              {!isAuthenticated ? (
                <p className="text-sm text-text-muted">
                  <Link to="/login" className="text-primary hover:text-primary font-medium">
                    Log in
                  </Link>
                  {' '}to create a saved search and get notifications.
                </p>
              ) : notifySimilarSuccess ? (
                <p className="text-sm text-success font-medium">
                  Saved. You&apos;ll get email alerts when new similar listings are added. Manage your saved searches in{' '}
                  <Link to="/saved-searches" className="text-primary hover:underline">Saved Searches</Link>.
                </p>
              ) : isOwner ? (
                <p className="text-sm text-text-muted">This is your listing.</p>
              ) : (
                <button
                  type="button"
                  onClick={() => setShowNotifySimilarModal(true)}
                  className="inline-flex items-center gap-2 px-4 py-2 bg-primary text-on-primary rounded-md hover:bg-primary-hover text-sm font-medium"
                >
                  <BellAlertIcon className="h-5 w-5" />
                  Notify me when similar listings appear
                </button>
              )}
            </div>

            {/* Rating Summary */}
            <RatingSummary summary={reviewSummary} />

            {/* Reviews */}
            <div>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold">Reviews</h2>
                {isAuthenticated && (
                  <button
                    onClick={() => setShowReviewForm(true)}
                    className="px-4 py-2 bg-primary text-on-primary rounded-md hover:bg-primary-hover"
                  >
                    Write a Review
                  </button>
                )}
              </div>
              <ReviewsDisplay
                reviews={reviews}
                pagination={reviewPagination}
                propertyId={property?.id}
                onRefresh={fetchReviews}
                onPageChange={fetchReviews}
              />
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Contact Card */}
            <div className="bg-surface rounded-lg shadow p-6">
              <h3 className="text-lg font-semibold mb-4">Contact Information</h3>
              {property.user && (
                <div className="space-y-2 mb-4">
                  <Link to={`/agents/${property.user.id}`} className="font-medium text-primary hover:text-primary">
                    {property.user.name}
                  </Link>
                  {property.user.phone && <p className="text-sm text-text-muted">{property.user.phone}</p>}
                  <p className="text-sm text-text-muted">{property.user.email}</p>
                </div>
              )}

              {isAuthenticated && !isOwner ? (
                <div className="space-y-2">
                  <button
                    onClick={() => setShowContactForm(true)}
                    className="w-full bg-primary text-on-primary py-2 px-4 rounded-md hover:bg-primary-hover"
                  >
                    Contact Agent
                  </button>
                  <button
                    onClick={() => setShowTourRequestForm(true)}
                    className="w-full bg-success-fill text-inverse py-2 px-4 rounded-md hover:bg-success-fill"
                  >
                    Request Tour
                  </button>
                </div>
              ) : isOwner ? (
                <div className="space-y-2">
                  <Link
                    to={`/properties/${propertySlug(property)}/edit`}
                    className="block w-full bg-primary text-on-primary py-2 px-4 rounded-md hover:bg-primary-hover text-center"
                  >
                    Edit Property
                  </Link>
                </div>
              ) : (
                <p className="text-sm text-text-muted">
                  Please <Link to="/login" className="text-primary">login</Link> to contact
                  the agent
                </p>
              )}
            </div>

            {/* Property Stats */}
            <div className="bg-surface rounded-lg shadow p-6">
              <h3 className="text-lg font-semibold mb-4">Property Stats</h3>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-text-muted">Views</span>
                  <span className="font-semibold">{stats.views || property.views || 0}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-text-muted">Saves</span>
                  <span className="font-semibold">{stats.saves || property.saves || 0}</span>
                </div>
                {stats.average_rating > 0 && (
                  <div className="flex justify-between">
                    <span className="text-text-muted">Rating</span>
                    <span className="font-semibold">
                      {stats.average_rating} / 5.0 ({stats.reviews_count} reviews)
                    </span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-text-muted">Listed</span>
                  <span className="font-semibold">
                    {new Date(property.created_at).toLocaleDateString()}
                  </span>
                </div>
              </div>
            </div>

            {/* Share Buttons */}
            <ShareButtons property={property} />
          </div>
        </div>
      </div>

      {/* Contact Form Modal */}
      <ContactForm
        isOpen={showContactForm}
        onClose={() => setShowContactForm(false)}
        property={property}
        receiverId={property?.user_id}
        onSuccess={() => {
          alert('Message sent successfully!');
        }}
      />

      {/* Tour Request Form Modal */}
      <TourRequestForm
        isOpen={showTourRequestForm}
        onClose={() => setShowTourRequestForm(false)}
        property={property}
        receiverId={property?.user_id}
        onSuccess={() => {
          alert('Tour request submitted successfully!');
        }}
      />

      {/* Review Form Modal */}
      <ReviewForm
        isOpen={showReviewForm}
        onClose={() => setShowReviewForm(false)}
        propertyId={property?.id}
        onSuccess={() => {
          setShowReviewForm(false);
          fetchReviews();
        }}
      />

      {/* Notify when similar - Save Search Modal */}
      <SaveSearchModal
        isOpen={showNotifySimilarModal}
        onClose={() => setShowNotifySimilarModal(false)}
        filters={buildSimilarFilters(property)}
        initialName={property ? `Similar to ${property.address || property.title || 'this listing'}` : ''}
        onSave={() => {
          setNotifySimilarSuccess(true);
          setShowNotifySimilarModal(false);
        }}
      />
    </div>
  );
};

export default PropertyDetail;
