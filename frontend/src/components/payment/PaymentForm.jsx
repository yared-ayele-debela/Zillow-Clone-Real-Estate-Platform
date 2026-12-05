import { useState } from 'react';
import { loadStripe } from '@stripe/stripe-js';
import {
  Elements,
  PaymentElement,
  useStripe,
  useElements,
} from '@stripe/react-stripe-js';
import { XMarkIcon } from '@heroicons/react/24/outline';

// Initialize Stripe (you'll need to set STRIPE_PUBLISHABLE_KEY in your .env)
const stripePromise = loadStripe(process.env.REACT_APP_STRIPE_PUBLISHABLE_KEY || '');

const PaymentFormContent = ({ amount, currency, onSuccess, onError, onCancel }) => {
  const stripe = useStripe();
  const elements = useElements();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!stripe || !elements) {
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const { error: submitError } = await elements.submit();
      if (submitError) {
        setError(submitError.message);
        setLoading(false);
        return;
      }

      const { error: confirmError } = await stripe.confirmPayment({
        elements,
        confirmParams: {
          return_url: window.location.origin + '/payments/success',
        },
        redirect: 'if_required',
      });

      if (confirmError) {
        setError(confirmError.message);
        setLoading(false);
      } else {
        // Payment succeeded
        if (onSuccess) {
          onSuccess();
        }
      }
    } catch (err) {
      setError(err.message || 'An error occurred');
      if (onError) {
        onError(err);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <div className="p-3 bg-danger-soft border border-danger text-danger rounded">
          {error}
        </div>
      )}

      <div className="bg-bg p-4 rounded-lg">
        <div className="flex justify-between items-center mb-2">
          <span className="text-sm text-text-muted">Amount</span>
          <span className="text-lg font-semibold text-text">
            {new Intl.NumberFormat('en-US', {
              style: 'currency',
              currency: currency || 'USD',
            }).format(amount)}
          </span>
        </div>
      </div>

      <PaymentElement />

      <div className="flex gap-3">
        <button
          type="submit"
          disabled={!stripe || loading}
          className="flex-1 bg-primary text-on-primary py-3 px-4 rounded-md hover:bg-primary-hover disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? 'Processing...' : `Pay ${new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: currency || 'USD',
          }).format(amount)}`}
        </button>
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-3 border border-border rounded-md hover:bg-bg"
          >
            Cancel
          </button>
        )}
      </div>
    </form>
  );
};

const PaymentForm = ({ isOpen, onClose, clientSecret, amount, currency = 'USD', onSuccess, onError }) => {
  if (!isOpen || !clientSecret) return null;

  return (
    <div className="fixed inset-0 bg-overlay flex items-center justify-center z-50 p-4">
      <div className="bg-surface rounded-lg max-w-md w-full p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold text-text">Payment</h2>
          <button
            onClick={onClose}
            className="text-text-muted hover:text-text-muted"
          >
            <XMarkIcon className="h-6 w-6" />
          </button>
        </div>

        <Elements
          stripe={stripePromise}
          options={{
            clientSecret,
            appearance: {
              theme: 'stripe',
            },
          }}
        >
          <PaymentFormContent
            amount={amount}
            currency={currency}
            onSuccess={onSuccess}
            onError={onError}
            onCancel={onClose}
          />
        </Elements>
      </div>
    </div>
  );
};

export default PaymentForm;
