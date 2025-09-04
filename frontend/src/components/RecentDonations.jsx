import { useState, useEffect } from 'react';
import { Heart, MessageCircle } from 'lucide-react';

function RecentDonations({ streamerId }) {
  const [donations, setDonations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDonations();
    
    // Set up polling for real-time updates
    const interval = setInterval(loadDonations, 10000); // Poll every 10 seconds
    
    return () => clearInterval(interval);
  }, [streamerId]);

  const loadDonations = async () => {
    try {
      // In real app, fetch from API
      // const response = await fetch(`/api/streamer/${streamerId}/donations`);
      // const data = await response.json();
      
      // Mock data for demo
      const mockDonations = [
        {
          id: 1,
          amount: 50000,
          currency: 'LAK',
          message: 'Great stream! Keep it up!',
          donorName: 'Anonymous',
          timestamp: new Date().toISOString()
        },
        {
          id: 2,
          amount: 25000,
          currency: 'LAK',
          message: 'Love your content!',
          donorName: 'StreamFan123',
          timestamp: new Date(Date.now() - 1800000).toISOString()
        },
        {
          id: 3,
          amount: 100000,
          currency: 'LAK',
          message: 'Amazing gameplay!',
          donorName: 'GamerPro',
          timestamp: new Date(Date.now() - 3600000).toISOString()
        },
        {
          id: 4,
          amount: 15000,
          currency: 'LAK',
          message: '',
          donorName: 'Anonymous',
          timestamp: new Date(Date.now() - 7200000).toISOString()
        }
      ];
      
      setDonations(mockDonations);
    } catch (error) {
      console.error('Failed to load donations:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US').format(amount) + ' LAK';
  };

  const formatTimeAgo = (timestamp) => {
    const now = new Date();
    const time = new Date(timestamp);
    const diffInMinutes = Math.floor((now - time) / (1000 * 60));
    
    if (diffInMinutes < 1) return 'Just now';
    if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
    
    const diffInHours = Math.floor(diffInMinutes / 60);
    if (diffInHours < 24) return `${diffInHours}h ago`;
    
    const diffInDays = Math.floor(diffInHours / 24);
    return `${diffInDays}d ago`;
  };

  return (
    <div className="card">
      <h2 className="text-xl font-bold mb-4 flex items-center">
        <Heart className="h-5 w-5 mr-2 text-primary-600" />
        Recent Donations
      </h2>
      
      {loading ? (
        <div className="space-y-3">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="animate-pulse">
              <div className="flex items-start space-x-3 p-3 bg-gray-50 rounded-lg">
                <div className="w-8 h-8 bg-gray-300 rounded-full"></div>
                <div className="flex-1">
                  <div className="h-4 bg-gray-300 rounded w-1/4 mb-2"></div>
                  <div className="h-3 bg-gray-300 rounded w-3/4"></div>
                </div>
                <div className="h-4 bg-gray-300 rounded w-16"></div>
              </div>
            </div>
          ))}
        </div>
      ) : donations.length > 0 ? (
        <div className="space-y-3 max-h-96 overflow-y-auto">
          {donations.map((donation) => (
            <div 
              key={donation.id} 
              className="flex items-start space-x-3 p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors animate-fade-in"
            >
              <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center flex-shrink-0">
                <Heart className="h-4 w-4 text-primary-600" />
              </div>
              
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-1">
                  <p className="font-medium text-gray-900 truncate">
                    {donation.donorName}
                  </p>
                  <p className="text-sm font-bold text-success-600">
                    {formatCurrency(donation.amount)}
                  </p>
                </div>
                
                {donation.message && (
                  <div className="flex items-start space-x-1 mb-1">
                    <MessageCircle className="h-3 w-3 text-gray-400 mt-0.5 flex-shrink-0" />
                    <p className="text-sm text-gray-600 break-words">
                      {donation.message}
                    </p>
                  </div>
                )}
                
                <p className="text-xs text-gray-500">
                  {formatTimeAgo(donation.timestamp)}
                </p>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-8">
          <Heart className="h-12 w-12 text-gray-300 mx-auto mb-3" />
          <p className="text-gray-500">No donations yet</p>
          <p className="text-sm text-gray-400">Be the first to support this streamer!</p>
        </div>
      )}
      
      {/* Live indicator */}
      <div className="mt-4 flex items-center justify-center text-xs text-gray-500">
        <div className="w-2 h-2 bg-green-500 rounded-full mr-2 animate-pulse"></div>
        Live updates
      </div>
    </div>
  );
}

export default RecentDonations;

