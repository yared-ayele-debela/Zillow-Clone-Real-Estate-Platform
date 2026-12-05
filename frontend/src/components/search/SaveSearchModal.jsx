import { useState, useEffect } from 'react';
import { XMarkIcon } from '@heroicons/react/24/outline';
import { savedSearchService } from '../../services/savedSearchService';

const SaveSearchModal = ({ isOpen, onClose, filters, onSave, initialName = '' }) => {
  const [name, setName] = useState(initialName);
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  // Pre-fill name when modal opens (e.g. "Similar to [address]")
  useEffect(() => {
    if (isOpen && initialName) {
      setName(initialName);
    }
    if (isOpen && !initialName) {
      setName('');
    }
  }, [isOpen, initialName]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!name.trim()) {
      setError('Please enter a name for this search');
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      const response = await savedSearchService.createSavedSearch({
        name: name.trim(),
        filters: filters,
        email_notifications: emailNotifications,
      });

      if (onSave) {
        onSave(response.saved_search);
      }

      // Reset form
      setName('');
      setEmailNotifications(true);
      onClose();
    } catch (error) {
      setError(error.response?.data?.message || 'Failed to save search');
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex items-center justify-center min-h-screen px-4">
        <div className="fixed inset-0 bg-overlay" onClick={onClose}></div>
        
        <div className="relative bg-surface rounded-lg shadow-xl max-w-md w-full p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold text-text">Save Search</h2>
            <button
              onClick={onClose}
              className="text-text-muted hover:text-text-muted"
            >
              <XMarkIcon className="w-6 h-6" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="bg-danger-soft border border-danger text-danger px-4 py-3 rounded">
                {error}
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-text mb-1">
                Search Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., 3 Bedroom Houses in LA"
                className="w-full px-3 py-2 border border-border rounded-md focus:outline-none focus:ring-primary focus:border-primary"
                required
              />
            </div>

            <div className="flex items-center">
              <input
                type="checkbox"
                id="email_notifications"
                checked={emailNotifications}
                onChange={(e) => setEmailNotifications(e.target.checked)}
                className="rounded border-border text-primary focus:ring-primary"
              />
              <label htmlFor="email_notifications" className="ml-2 text-sm text-text">
                Email me when new properties match this search
              </label>
            </div>

            <div className="flex gap-2 pt-4">
              <button
                type="submit"
                disabled={isLoading}
                className="flex-1 bg-primary text-on-primary py-2 px-4 rounded-md hover:bg-primary-hover focus:outline-none focus:ring-2 focus:ring-primary disabled:opacity-50"
              >
                {isLoading ? 'Saving...' : 'Save Search'}
              </button>
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 border border-border rounded-md hover:bg-bg focus:outline-none focus:ring-2 focus:ring-border"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default SaveSearchModal;
