import React, { useState, useEffect } from 'react';
import { RefreshCw, AlertCircle } from 'lucide-react';

interface LoadingWithTimeoutProps {
  isLoading: boolean;
  error?: string | null;
  onRetry: () => void;
  timeout?: number;
  children: React.ReactNode;
}

const LoadingWithTimeout: React.FC<LoadingWithTimeoutProps> = ({
  isLoading,
  error,
  onRetry,
  timeout = 10000,
  children
}) => {
  const [hasTimedOut, setHasTimedOut] = useState(false);

  useEffect(() => {
    if (isLoading) {
      setHasTimedOut(false);
      const timer = setTimeout(() => {
        setHasTimedOut(true);
      }, timeout);

      return () => clearTimeout(timer);
    }
  }, [isLoading, timeout]);

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center h-64 space-y-4">
        <AlertCircle className="w-12 h-12 text-red-500" />
        <div className="text-center">
          <h3 className="text-lg font-medium text-gray-900">Connection Error</h3>
          <p className="text-sm text-gray-600 mt-1">{error}</p>
        </div>
        <button onClick={onRetry} className="btn-primary flex items-center space-x-2">
          <RefreshCw className="w-4 h-4" />
          <span>Retry</span>
        </button>
      </div>
    );
  }

  if (isLoading && hasTimedOut) {
    return (
      <div className="flex flex-col items-center justify-center h-64 space-y-4">
        <AlertCircle className="w-12 h-12 text-yellow-500" />
        <div className="text-center">
          <h3 className="text-lg font-medium text-gray-900">Loading Timeout</h3>
          <p className="text-sm text-gray-600 mt-1">
            The request is taking longer than expected. This might be due to server connectivity issues.
          </p>
        </div>
        <button onClick={onRetry} className="btn-primary flex items-center space-x-2">
          <RefreshCw className="w-4 h-4" />
          <span>Retry</span>
        </button>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-sm text-gray-600">Loading...</div>
      </div>
    );
  }

  return <>{children}</>;
};

export default LoadingWithTimeout;
