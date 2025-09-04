import { Link } from 'react-router-dom';
import { Heart, Users, Zap } from 'lucide-react';

function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 to-purple-50">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div className="flex items-center">
              <Heart className="h-8 w-8 text-primary-600 mr-2" />
              <h1 className="text-2xl font-bold text-gray-900">StreamDonate</h1>
            </div>
            <nav className="flex space-x-8">
              <Link to="/dashboard" className="text-gray-600 hover:text-primary-600 transition-colors">
                Dashboard
              </Link>
            </nav>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center">
          <h1 className="text-4xl md:text-6xl font-bold text-gray-900 mb-6">
            Support Your Favorite
            <span className="text-primary-600 block">Streamers</span>
          </h1>
          <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
            StreamDonate connects donors with streamers through secure PhaPay payments 
            and real-time Streamlabs alerts. Make your support count!
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link 
              to="/s/test_streamer" 
              className="btn-primary text-lg px-8 py-3"
            >
              Try Demo Donation
            </Link>
            <Link 
              to="/dashboard" 
              className="btn-secondary text-lg px-8 py-3"
            >
              Streamer Dashboard
            </Link>
          </div>
        </div>

        {/* Features */}
        <div className="mt-24 grid md:grid-cols-3 gap-8">
          <div className="text-center">
            <div className="bg-primary-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
              <Zap className="h-8 w-8 text-primary-600" />
            </div>
            <h3 className="text-xl font-semibold mb-2">Real-time Alerts</h3>
            <p className="text-gray-600">
              Instant notifications on your stream when donations are received
            </p>
          </div>
          
          <div className="text-center">
            <div className="bg-success-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
              <Heart className="h-8 w-8 text-success-600" />
            </div>
            <h3 className="text-xl font-semibold mb-2">Secure Payments</h3>
            <p className="text-gray-600">
              PhaPay integration with BCEL, JDB, LDB, and IB support
            </p>
          </div>
          
          <div className="text-center">
            <div className="bg-purple-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
              <Users className="h-8 w-8 text-purple-600" />
            </div>
            <h3 className="text-xl font-semibold mb-2">Easy Setup</h3>
            <p className="text-gray-600">
              Connect your Streamlabs account and start receiving donations
            </p>
          </div>
        </div>

        {/* How it Works */}
        <div className="mt-24">
          <h2 className="text-3xl font-bold text-center mb-12">How It Works</h2>
          <div className="grid md:grid-cols-4 gap-8">
            <div className="text-center">
              <div className="bg-primary-600 text-white w-8 h-8 rounded-full flex items-center justify-center mx-auto mb-4 text-sm font-bold">
                1
              </div>
              <h4 className="font-semibold mb-2">Visit Streamer Page</h4>
              <p className="text-sm text-gray-600">Go to /s/streamer-handle</p>
            </div>
            <div className="text-center">
              <div className="bg-primary-600 text-white w-8 h-8 rounded-full flex items-center justify-center mx-auto mb-4 text-sm font-bold">
                2
              </div>
              <h4 className="font-semibold mb-2">Choose Amount</h4>
              <p className="text-sm text-gray-600">Select or enter donation amount</p>
            </div>
            <div className="text-center">
              <div className="bg-primary-600 text-white w-8 h-8 rounded-full flex items-center justify-center mx-auto mb-4 text-sm font-bold">
                3
              </div>
              <h4 className="font-semibold mb-2">Pay with PhaPay</h4>
              <p className="text-sm text-gray-600">Secure payment via QR or link</p>
            </div>
            <div className="text-center">
              <div className="bg-primary-600 text-white w-8 h-8 rounded-full flex items-center justify-center mx-auto mb-4 text-sm font-bold">
                4
              </div>
              <h4 className="font-semibold mb-2">Alert Triggered</h4>
              <p className="text-sm text-gray-600">Real-time alert on stream</p>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12 mt-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="flex items-center justify-center mb-4">
            <Heart className="h-6 w-6 text-primary-400 mr-2" />
            <span className="text-xl font-bold">StreamDonate</span>
          </div>
          <p className="text-gray-400">
            Connecting streamers and supporters through secure donations
          </p>
        </div>
      </footer>
    </div>
  );
}

export default HomePage;

