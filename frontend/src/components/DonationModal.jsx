import { useState } from 'react';
import { X, QrCode, ExternalLink, Copy, CheckCircle } from 'lucide-react';

function DonationModal({ paymentData, amount, onClose }) {
  const [copied, setCopied] = useState(false);

  const handleCopyLink = () => {
    navigator.clipboard.writeText(paymentData.redirectURL);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handlePaymentClick = () => {
    window.open(paymentData.redirectURL, '_blank');
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US').format(amount) + ' LAK';
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-900">Complete Your Donation</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        <div className="text-center mb-6">
          <div className="bg-primary-50 rounded-lg p-4 mb-4">
            <p className="text-lg font-semibold text-primary-900">
              Donation Amount: {formatCurrency(amount)}
            </p>
          </div>

          {/* QR Code Placeholder */}
          <div className="bg-gray-100 rounded-lg p-8 mb-4 flex items-center justify-center">
            <div className="text-center">
              <QrCode className="h-24 w-24 text-gray-400 mx-auto mb-2" />
              <p className="text-sm text-gray-600">
                QR Code for PhaPay Payment
              </p>
              <p className="text-xs text-gray-500 mt-1">
                Scan with your banking app
              </p>
            </div>
          </div>

          <p className="text-sm text-gray-600 mb-6">
            Scan the QR code above with your banking app or use the payment link below
          </p>
        </div>

        {/* Payment Link */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Payment Link
          </label>
          <div className="flex items-center space-x-2">
            <input
              type="text"
              value={paymentData.redirectURL}
              readOnly
              className="input flex-1 bg-gray-50 text-sm"
            />
            <button
              onClick={handleCopyLink}
              className={`btn ${copied ? 'btn-success' : 'btn-secondary'} px-3`}
            >
              {copied ? (
                <CheckCircle className="h-4 w-4" />
              ) : (
                <Copy className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col space-y-3">
          <button
            onClick={handlePaymentClick}
            className="btn-primary w-full flex items-center justify-center"
          >
            <ExternalLink className="h-5 w-5 mr-2" />
            Open Payment Page
          </button>
          
          <button
            onClick={onClose}
            className="btn-secondary w-full"
          >
            Close
          </button>
        </div>

        {/* Instructions */}
        <div className="mt-6 p-4 bg-blue-50 rounded-lg">
          <h4 className="font-medium text-blue-900 mb-2">Payment Instructions:</h4>
          <ol className="text-sm text-blue-800 space-y-1">
            <li>1. Scan the QR code or click "Open Payment Page"</li>
            <li>2. Complete payment through PhaPay</li>
            <li>3. Your donation will appear on the stream automatically</li>
          </ol>
        </div>

        {/* Transaction Reference */}
        <div className="mt-4 text-center">
          <p className="text-xs text-gray-500">
            Transaction Reference: {paymentData.transactionRef}
          </p>
        </div>
      </div>
    </div>
  );
}

export default DonationModal;

