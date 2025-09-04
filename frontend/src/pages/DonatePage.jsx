import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { Heart, User, MessageCircle, QrCode, ExternalLink } from 'lucide-react';
import DonationModal from '../components/DonationModal';
import RecentDonations from '../components/RecentDonations';
import { getStreamer, createDonation } from '../utils/api';

const PRESET_AMOUNTS = [10000, 25000, 50000, 100000, 250000, 500000]; // LAK

function DonatePage() {
  const { streamerHandle } = useParams();
  const [streamer, setStreamer] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Donation form state
  const [amount, setAmount] = useState('');
  const [customAmount, setCustomAmount] = useState('');
  const [message, setMessage] = useState('');
  const [anonymous, setAnonymous] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [paymentData, setPaymentData] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    loadStreamer();
  }, [streamerHandle]);

  const loadStreamer = async () => {
    try {
      setLoading(true);
      const data = await getStreamer(streamerHandle);
      setStreamer(data);
    } catch (err) {
      setError('Streamer not found');
    } finally {
      setLoading(false);
    }
  };

  const handleAmountSelect = (selectedAmount) => {
    setAmount(selectedAmount);
    setCustomAmount('');
  };

  const handleCustomAmountChange = (e) => {
    const value = e.target.value;
    setCustomAmount(value);
    setAmount(value);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    const donationAmount = parseInt(amount) || parseInt(customAmount);
    if (!donationAmount || donationAmount < 1000) {
      alert('Minimum donation amount is 1,000 LAK');
      return;
    }

    try {
      setSubmitting(true);
      const response = await createDonation({
        streamerId: streamer.id,
        amount: donationAmount,
        currency: 'LAK',
        message,
        anonymous
      });

      setPaymentData(response);
      setShowModal(true);
    } catch (err) {
      alert('Failed to create donation. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US').format(amount) + ' LAK';
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Streamer Not Found</h1>
          <p className="text-gray-600">The streamer you're looking for doesn't exist.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 to-purple-50">
      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Streamer Profile */}
        <div className="card mb-8">
          <div className="flex items-center mb-6">
            <img
              src={streamer.profileImage}
              alt={streamer.displayName}
              className="w-20 h-20 rounded-full mr-6"
            />
            <div>
              <h1 className="text-3xl font-bold text-gray-900">{streamer.displayName}</h1>
              <p className="text-gray-600">@{streamer.handle}</p>
            </div>
          </div>
          <p className="text-gray-700 mb-4">{streamer.description}</p>
          <div className="flex items-center text-sm text-gray-500">
            <Heart className="h-4 w-4 mr-1" />
            <span>Total donations: {formatCurrency(streamer.totalDonations)}</span>
          </div>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Donation Form */}
          <div className="card">
            <h2 className="text-2xl font-bold mb-6">Support {streamer.displayName}</h2>
            
            <form onSubmit={handleSubmit}>
              {/* Amount Selection */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  Choose Amount
                </label>
                <div className="grid grid-cols-3 gap-3 mb-4">
                  {PRESET_AMOUNTS.map((presetAmount) => (
                    <button
                      key={presetAmount}
                      type="button"
                      onClick={() => handleAmountSelect(presetAmount)}
                      className={`p-3 rounded-lg border text-sm font-medium transition-colors ${
                        amount == presetAmount
                          ? 'border-primary-600 bg-primary-50 text-primary-700'
                          : 'border-gray-300 hover:border-primary-300'
                      }`}
                    >
                      {formatCurrency(presetAmount)}
                    </button>
                  ))}
                </div>
                
                <div className="relative">
                  <input
                    type="number"
                    placeholder="Custom amount (LAK)"
                    value={customAmount}
                    onChange={handleCustomAmountChange}
                    className="input"
                    min="1000"
                  />
                </div>
              </div>

              {/* Message */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Message (Optional)
                </label>
                <textarea
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Say something nice..."
                  className="input h-24 resize-none"
                  maxLength={200}
                />
                <p className="text-xs text-gray-500 mt-1">{message.length}/200</p>
              </div>

              {/* Anonymous Option */}
              <div className="mb-6">
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={anonymous}
                    onChange={(e) => setAnonymous(e.target.checked)}
                    className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                  />
                  <span className="ml-2 text-sm text-gray-700">Donate anonymously</span>
                </label>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={!amount || submitting}
                className="btn-primary w-full text-lg py-3 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {submitting ? (
                  <div className="flex items-center justify-center">
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                    Creating Payment...
                  </div>
                ) : (
                  <>
                    <Heart className="h-5 w-5 mr-2 inline" />
                    Donate {amount ? formatCurrency(parseInt(amount)) : ''}
                  </>
                )}
              </button>
            </form>
          </div>

          {/* Recent Donations */}
          <RecentDonations streamerId={streamer.id} />
        </div>
      </div>

      {/* Payment Modal */}
      {showModal && paymentData && (
        <DonationModal
          paymentData={paymentData}
          amount={parseInt(amount)}
          onClose={() => setShowModal(false)}
        />
      )}
    </div>
  );
}

export default DonatePage;

