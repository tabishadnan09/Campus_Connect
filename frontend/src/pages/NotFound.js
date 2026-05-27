import React from 'react';
import { Link } from 'react-router-dom';
import { Home, ArrowLeft, Search } from 'lucide-react';

const NotFound = () => {
  return (
    <div className="min-h-screen bg-gray-50 pt-16 flex items-center justify-center">
      <div className="container">
        <div className="max-w-2xl mx-auto text-center">
          {/* 404 Illustration */}
          <div className="mb-8">
            <div className="relative inline-block">
              <div className="text-9xl font-bold text-primary-200">404</div>
              <div className="absolute inset-0 flex items-center justify-center">
                <Search className="w-24 h-24 text-primary-600" />
              </div>
            </div>
          </div>

          {/* Error Message */}
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Page Not Found
          </h1>
          
          <p className="text-xl text-gray-600 mb-8">
            Oops! The page you're looking for seems to have vanished into the digital void.
          </p>

          {/* Possible Reasons */}
          <div className="bg-white rounded-xl p-6 shadow-lg mb-8 text-left">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">
              This might have happened because:
            </h2>
            <ul className="space-y-2 text-gray-600">
              <li className="flex items-start">
                <span className="text-primary-600 mr-2">•</span>
                The URL was typed incorrectly
              </li>
              <li className="flex items-start">
                <span className="text-primary-600 mr-2">•</span>
                The page has been moved or deleted
              </li>
              <li className="flex items-start">
                <span className="text-primary-600 mr-2">•</span>
                You don't have permission to access this page
              </li>
              <li className="flex items-start">
                <span className="text-primary-600 mr-2">•</span>
                The link you followed is broken
              </li>
            </ul>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              to="/"
              className="btn-primary inline-flex items-center justify-center"
            >
              <Home className="w-4 h-4 mr-2" />
              Go to Homepage
            </Link>
            
            <button
              onClick={() => window.history.back()}
              className="btn-secondary inline-flex items-center justify-center"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Go Back
            </button>
          </div>

          {/* Help Section */}
          <div className="mt-12 bg-blue-50 rounded-xl p-6">
            <h3 className="text-lg font-semibold text-blue-900 mb-3">
              Need Help?
            </h3>
            <p className="text-blue-800 mb-4">
              If you believe this is an error or need assistance finding what you're looking for,
              please don't hesitate to reach out to us.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center text-sm">
              <div className="flex items-center justify-center space-x-2">
                <span className="font-medium">Email:</span>
                <a href="mailto:tnp@jitnagpur.edu.in" className="text-blue-600 hover:text-blue-700">
                  tnp@jitnagpur.edu.in
                </a>
              </div>
              <div className="flex items-center justify-center space-x-2">
                <span className="font-medium">Phone:</span>
                <a href="tel:+917122250123" className="text-blue-600 hover:text-blue-700">
                  +91-712-2250123
                </a>
              </div>
            </div>
          </div>

          {/* Quick Links */}
          <div className="mt-8">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Quick Links
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <Link
                to="/"
                className="p-3 bg-white rounded-lg shadow hover:shadow-md transition-shadow text-center"
              >
                <Home className="w-6 h-6 mx-auto mb-2 text-primary-600" />
                <span className="text-sm text-gray-700">Home</span>
              </Link>
              <Link
                to="/about"
                className="p-3 bg-white rounded-lg shadow hover:shadow-md transition-shadow text-center"
              >
                <Search className="w-6 h-6 mx-auto mb-2 text-primary-600" />
                <span className="text-sm text-gray-700">About</span>
              </Link>
              <Link
                to="/announcements"
                className="p-3 bg-white rounded-lg shadow hover:shadow-md transition-shadow text-center"
              >
                <Search className="w-6 h-6 mx-auto mb-2 text-primary-600" />
                <span className="text-sm text-gray-700">Announcements</span>
              </Link>
              <Link
                to="/contact"
                className="p-3 bg-white rounded-lg shadow hover:shadow-md transition-shadow text-center"
              >
                <Search className="w-6 h-6 mx-auto mb-2 text-primary-600" />
                <span className="text-sm text-gray-700">Contact</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NotFound;
