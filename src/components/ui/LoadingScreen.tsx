import React from 'react';

const LoadingScreen: React.FC = () => {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
      <div className="text-center">
        <div className="w-16 h-16 bg-primary-600 rounded-2xl flex items-center justify-center mx-auto mb-4 animate-pulse-slow">
          <span className="text-white font-bold text-2xl">S</span>
        </div>
        <h1 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
          Spendly
        </h1>
        <p className="text-sm text-gray-600 dark:text-gray-400">
          Loading your financial data...
        </p>
      </div>
    </div>
  );
};

export default LoadingScreen;
