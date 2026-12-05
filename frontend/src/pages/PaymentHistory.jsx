import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowDownTrayIcon } from '@heroicons/react/24/outline';
import paymentService from '../services/paymentService';

const PaymentHistory = () => {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({});
  const [page, setPage] = useState(1);

  useEffect(() => {
    fetchPayments(page);
  }, [page]);

  const fetchPayments = async (requestedPage = page) => {
    try {
      setLoading(true);
      const data = await paymentService.getPaymentHistory({ page: requestedPage });
      setPayments(data.data || []);
      setPagination(data);
    } catch (err) {
      console.error('Failed to fetch payments:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleRefund = async (paymentId) => {
    if (!window.confirm('Are you sure you want to request a refund for this payment?')) {
      return;
    }

    try {
      await paymentService.requestRefund(paymentId);
      alert('Refund request submitted successfully');
      fetchPayments();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to request refund');
    }
  };

  const downloadInvoice = (payment) => {
    // Generate invoice HTML
    const textColor = getComputedStyle(document.documentElement).getPropertyValue('--text').trim();
    const invoiceHTML = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Invoice #${payment.id}</title>
        <style>
          body { font-family: Arial, sans-serif; padding: 20px; }
          body { color: ${textColor}; }
          .header { border-bottom: 2px solid ${textColor}; padding-bottom: 20px; margin-bottom: 20px; }
          .details { margin: 20px 0; }
          .total { font-size: 18px; font-weight: bold; margin-top: 20px; }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>Invoice</h1>
          <p>Invoice #${payment.id}</p>
          <p>Date: ${new Date(payment.created_at).toLocaleDateString()}</p>
        </div>
        <div class="details">
          <p><strong>Type:</strong> ${payment.type.replace('_', ' ')}</p>
          ${payment.property ? `<p><strong>Property:</strong> ${payment.property.title}</p>` : ''}
          <p><strong>Amount:</strong> $${payment.amount.toFixed(2)}</p>
          <p><strong>Status:</strong> ${payment.status}</p>
        </div>
        <div class="total">
          <p>Total: $${payment.amount.toFixed(2)}</p>
        </div>
      </body>
      </html>
    `;

    const blob = new Blob([invoiceHTML], { type: 'text/html' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `invoice_${payment.id}.html`);
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed':
        return 'bg-success-soft text-success';
      case 'pending':
        return 'bg-warning-soft text-warning';
      case 'failed':
        return 'bg-danger-soft text-danger';
      case 'refunded':
        return 'bg-surface text-text';
      default:
        return 'bg-surface text-text';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-bg flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-text-muted">Loading payment history...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-bg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-3xl font-bold text-text mb-8">Payment History</h1>

        {payments.length === 0 ? (
          <div className="bg-surface rounded-lg shadow p-12 text-center">
            <p className="text-text-muted">No payments found</p>
          </div>
        ) : (
          <div className="bg-surface rounded-lg shadow overflow-hidden">
            <table className="min-w-full divide-y divide-border">
              <thead className="bg-bg">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-text-muted uppercase">Date</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-text-muted uppercase">Type</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-text-muted uppercase">Property</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-text-muted uppercase">Amount</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-text-muted uppercase">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-text-muted uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-surface divide-y divide-border">
                {payments.map((payment) => (
                  <tr key={payment.id}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-text">
                      {new Date(payment.created_at).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-text">
                      {payment.type.replace('_', ' ')}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-text">
                      {payment.property ? (
                        <Link
                          to={`/properties/${payment.property.uuid || payment.property.id}`}
                          className="text-primary hover:text-primary"
                        >
                          {payment.property.title}
                        </Link>
                      ) : (
                        'N/A'
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-text">
                      ${payment.amount.toFixed(2)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span
                        className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(
                          payment.status
                        )}`}
                      >
                        {payment.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex gap-2">
                        <button
                          onClick={() => downloadInvoice(payment)}
                          className="text-primary hover:text-primary"
                          title="Download Invoice"
                        >
                          <ArrowDownTrayIcon className="h-5 w-5" />
                        </button>
                        {payment.status === 'completed' && (
                          <button
                            onClick={() => handleRefund(payment.id)}
                            className="text-danger hover:text-danger text-sm"
                          >
                            Request Refund
                          </button>
                        )}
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
          <div className="mt-6 flex justify-center gap-2">
            {Array.from({ length: pagination.last_page }, (_, i) => i + 1).map((page) => (
              <button
                key={page}
                onClick={() => setPage(page)}
                className={`px-4 py-2 border rounded ${
                  pagination.current_page === page
                    ? 'bg-primary text-on-primary'
                    : 'hover:bg-bg'
                }`}
              >
                {page}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default PaymentHistory;
