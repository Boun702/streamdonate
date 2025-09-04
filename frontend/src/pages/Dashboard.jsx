import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  Settings, 
  ExternalLink, 
  Heart, 
  TrendingUp, 
  Users, 
  Bell,
  Copy,
  CheckCircle
} from 'lucide-react';

function Dashboard() {
  const [streamer, setStreamer] = useState(null);
  const [donations, setDonations] = useState([]);
  const [settings, setSettings] = useState({
    alertSound: 'default',
    alertAnimation: 'default',
    displayName: '',
    description: ''
  });
  const [copied, setCopied] = useState(false);

  // Mock data for demo
  useEffect(() => {
    // In real app, fetch from API
    setStreamer({
      id: 'test_streamer',
      handle: 'test_streamer',
      displayName: 'Test Streamer',
      description: 'Welcome to my test stream!',
      streamlabsConnected: false,
      totalDonations: 150000,
      donationCount: 12
    });

    setDonations([
      {
        id: 1,
        amount: 50000,
        currency: 'LAK',
        message: 'Great stream!',
        donorName: 'Anonymous',
        timestamp: new Date().toISOString()
      },
      {
        id: 2,
        amount: 25000,
        currency: 'LAK',
        message: 'Keep it up!',
        donorName: 'Supporter123',
        timestamp: new Date(Date.now() - 3600000).toISOString()
      }
    ]);
  }, []);

  const handleConnectStreamlabs = () => {
    // Redirect to Streamlabs OAuth
    window.location.href = '/auth/streamlabs';
  };

  const handleCopyLink = () => {
    const donateUrl = `${window.location.origin}/s/${streamer?.handle}`;
    navigator.clipboard.writeText(donateUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US').format(amount) + ' LAK';
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString();
  };

  if (!streamer) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div className="flex items-center">
              <Heart className="h-8 w-8 text-primary-600 mr-2" />
              <Link to="/" className="text-2xl font-bold text-gray-900">
                StreamDonate
              </Link>
            </div>
            <nav className="flex items-center space-x-4">
              <Link 
                to={`/s/${streamer.handle}`}
                className="btn-secondary flex items-center"
              >
                <ExternalLink className="h-4 w-4 mr-2" />
                View Donate Page
              </Link>
            </nav>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Page Title */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-600">Manage your donations and settings</p>
        </div>

        {/* Stats Cards */}
        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <div className="card">
            <div className="flex items-center">
              <div className="bg-success-100 p-3 rounded-lg">
                <Heart className="h-6 w-6 text-success-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm text-gray-600">Total Donations</p>
                <p className="text-2xl font-bold text-gray-900">
                  {formatCurrency(streamer.totalDonations)}
                </p>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="flex items-center">
              <div className="bg-primary-100 p-3 rounded-lg">
                <Users className="h-6 w-6 text-primary-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm text-gray-600">Total Donors</p>
                <p className="text-2xl font-bold text-gray-900">{streamer.donationCount}</p>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="flex items-center">
              <div className="bg-warning-100 p-3 rounded-lg">
                <TrendingUp className="h-6 w-6 text-warning-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm text-gray-600">Average Donation</p>
                <p className="text-2xl font-bold text-gray-900">
                  {formatCurrency(Math.round(streamer.totalDonations / streamer.donationCount))}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Streamlabs Connection */}
          <div className="card">
            <h2 className="text-xl font-bold mb-4 flex items-center">
              <Bell className="h-5 w-5 mr-2" />
              Streamlabs Integration
            </h2>
            
            {streamer.streamlabsConnected ? (
              <div className="flex items-center justify-between p-4 bg-success-50 rounded-lg">
                <div className="flex items-center">
                  <CheckCircle className="h-5 w-5 text-success-600 mr-2" />
                  <span className="text-success-800 font-medium">Connected to Streamlabs</span>
                </div>
                <button className="btn-danger text-sm">
                  Disconnect
                </button>
              </div>
            ) : (
              <div>
                <p className="text-gray-600 mb-4">
                  Connect your Streamlabs account to receive real-time donation alerts on your stream.
                </p>
                <button 
                  onClick={handleConnectStreamlabs}
                  className="btn-primary"
                >
                  Connect Streamlabs
                </button>
              </div>
            )}
          </div>

          {/* Donation Link */}
          <div className="card">
            <h2 className="text-xl font-bold mb-4">Your Donation Link</h2>
            <p className="text-gray-600 mb-4">
              Share this link with your audience to receive donations.
            </p>
            <div className="flex items-center space-x-2">
              <input
                type="text"
                value={`${window.location.origin}/s/${streamer.handle}`}
                readOnly
                className="input flex-1 bg-gray-50"
              />
              <button
                onClick={handleCopyLink}
                className={`btn ${copied ? 'btn-success' : 'btn-secondary'}`}
              >
                {copied ? (
                  <CheckCircle className="h-4 w-4" />
                ) : (
                  <Copy className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>

          {/* Alert Settings */}
          <div className="card">
            <h2 className="text-xl font-bold mb-4 flex items-center">
              <Settings className="h-5 w-5 mr-2" />
              Alert Settings
            </h2>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Alert Sound
                </label>
                <select 
                  value={settings.alertSound}
                  onChange={(e) => setSettings({...settings, alertSound: e.target.value})}
                  className="input"
                >
                  <option value="default">Default</option>
                  <option value="chime">Chime</option>
                  <option value="bell">Bell</option>
                  <option value="coin">Coin</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Alert Animation
                </label>
                <select 
                  value={settings.alertAnimation}
                  onChange={(e) => setSettings({...settings, alertAnimation: e.target.value})}
                  className="input"
                >
                  <option value="default">Default</option>
                  <option value="bounce">Bounce</option>
                  <option value="slide">Slide</option>
                  <option value="fade">Fade</option>
                </select>
              </div>

              <button className="btn-primary">
                Save Settings
              </button>
            </div>
          </div>

          {/* Recent Donations */}
          <div className="card">
            <h2 className="text-xl font-bold mb-4">Recent Donations</h2>
            
            {donations.length > 0 ? (
              <div className="space-y-3">
                {donations.map((donation) => (
                  <div key={donation.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div>
                      <p className="font-medium">{donation.donorName}</p>
                      <p className="text-sm text-gray-600">{donation.message}</p>
                      <p className="text-xs text-gray-500">{formatDate(donation.timestamp)}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-success-600">
                        {formatCurrency(donation.amount)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500 text-center py-8">
                No donations yet. Share your donation link to get started!
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;

