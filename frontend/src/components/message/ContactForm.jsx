import { useState } from 'react';
import { XMarkIcon } from '@heroicons/react/24/outline';
import messageService from '../../services/messageService';
import useAuthStore from '../../store/authStore';

const ContactForm = ({ isOpen, onClose, property, receiverId, onSuccess }) => {
  const { user } = useAuthStore();
  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    message: '',
    subject: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      await messageService.sendMessage({
        receiver_id: receiverId,
        property_id: property?.id,
        subject: formData.subject || `Inquiry about ${property?.title}`,
        message: formData.message,
        type: 'inquiry',
      });

      if (onSuccess) {
        onSuccess();
      }
      onClose();
      setFormData({
        name: user?.name || '',
        email: user?.email || '',
        phone: user?.phone || '',
        message: '',
        subject: '',
      });
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to send message');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-overlay flex items-center justify-center z-50 p-4">
      <div className="bg-surface rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-surface border-b border-border px-6 py-4 flex items-center justify-between">
          <h2 className="text-xl font-semibold text-text">
            Contact {property?.user?.name || 'Agent'}
          </h2>
          <button
            onClick={onClose}
            className="text-text-muted hover:text-text-muted"
          >
            <XMarkIcon className="h-6 w-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6">
          {error && (
            <div className="mb-4 p-3 bg-danger-soft border border-danger text-danger rounded">
              {error}
            </div>
          )}

          {property && (
            <div className="mb-6 p-4 bg-bg rounded-lg">
              <h3 className="font-medium text-text mb-2">{property.title}</h3>
              <p className="text-sm text-text-muted">
                {property.address}, {property.city}, {property.state}
              </p>
              <p className="text-sm font-semibold text-primary mt-1">
                ${property.price?.toLocaleString()}
              </p>
            </div>
          )}

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-text mb-1">
                Your Name *
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
                className="w-full px-3 py-2 border border-border rounded-md focus:ring-primary focus:border-primary"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-text mb-1">
                Email *
              </label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                required
                className="w-full px-3 py-2 border border-border rounded-md focus:ring-primary focus:border-primary"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-text mb-1">
                Phone
              </label>
              <input
                type="tel"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                className="w-full px-3 py-2 border border-border rounded-md focus:ring-primary focus:border-primary"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-text mb-1">
                Subject
              </label>
              <input
                type="text"
                value={formData.subject}
                onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                placeholder={`Inquiry about ${property?.title || 'property'}`}
                className="w-full px-3 py-2 border border-border rounded-md focus:ring-primary focus:border-primary"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-text mb-1">
                Message *
              </label>
              <textarea
                value={formData.message}
                onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                required
                rows={6}
                className="w-full px-3 py-2 border border-border rounded-md focus:ring-primary focus:border-primary"
                placeholder="Tell the agent about your interest in this property..."
              />
            </div>
          </div>

          <div className="mt-6 flex gap-3">
            <button
              type="submit"
              disabled={loading}
              className="flex-1 bg-primary text-on-primary py-2 px-4 rounded-md hover:bg-primary-hover disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Sending...' : 'Send Message'}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-border rounded-md hover:bg-bg"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ContactForm;
