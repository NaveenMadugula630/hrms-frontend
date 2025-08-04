import React from 'react';
import { TrendingUp, Clock, AlertCircle, CheckCircle } from 'lucide-react';

interface QuickAction {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  description: string;
  count?: number;
  status: 'success' | 'warning' | 'info' | 'urgent';
  action: string;
}

const quickActions: QuickAction[] = [
  {
    icon: AlertCircle,
    title: 'Pending Approvals',
    description: 'Items requiring your attention',
    count: 3,
    status: 'urgent',
    action: 'Review Now'
  },
  {
    icon: Clock,
    title: 'Timesheet Reminders',
    description: 'Employees with missing timesheets',
    count: 7,
    status: 'warning',
    action: 'Send Reminders'
  },
  {
    icon: CheckCircle,
    title: 'Completed Onboarding',
    description: 'New hires ready for work',
    count: 2,
    status: 'success',
    action: 'View Details'
  },
  {
    icon: TrendingUp,
    title: 'Monthly Reports',
    description: 'Generate performance insights',
    status: 'info',
    action: 'Generate'
  }
];

const FeaturedModules: React.FC = () => {
  const getStatusClasses = (status: string) => {
    switch (status) {
      case 'urgent':
        return {
          bg: 'bg-red-50 dark:bg-red-900/20',
          border: 'border-red-200 dark:border-red-800',
          icon: 'text-red-600 dark:text-red-400',
          button: 'bg-red-600 hover:bg-red-700 text-white'
        };
      case 'warning':
        return {
          bg: 'bg-yellow-50 dark:bg-yellow-900/20',
          border: 'border-yellow-200 dark:border-yellow-800',
          icon: 'text-yellow-600 dark:text-yellow-400',
          button: 'bg-yellow-600 hover:bg-yellow-700 text-white'
        };
      case 'success':
        return {
          bg: 'bg-green-50 dark:bg-green-900/20',
          border: 'border-green-200 dark:border-green-800',
          icon: 'text-green-600 dark:text-green-400',
          button: 'bg-green-600 hover:bg-green-700 text-white'
        };
      default:
        return {
          bg: 'bg-blue-50 dark:bg-blue-900/20',
          border: 'border-blue-200 dark:border-blue-800',
          icon: 'text-blue-600 dark:text-blue-400',
          button: 'bg-blue-600 hover:bg-blue-700 text-white'
        };
    }
  };

  return (
    <div className="bg-gradient-to-br from-white via-gray-50 to-white dark:from-dark-800 dark:via-dark-700 dark:to-dark-800 rounded-2xl shadow-lg hover:shadow-xl border border-gray-100 dark:border-dark-600 p-4 transform hover:scale-[1.02] transition-all duration-300">
      <h3 className="text-base font-semibold text-gray-900 dark:text-white mb-4">
        Quick Actions
      </h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {quickActions.map((action, index) => {
          const Icon = action.icon;
          const statusClasses = getStatusClasses(action.status);
          
          return (
            <div
              key={index}
              className={`${statusClasses.bg} ${statusClasses.border} border rounded-xl p-4 transition-all duration-200 hover:shadow-medium`}
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center">
                  <Icon className={`w-5 h-5 ${statusClasses.icon} mr-2`} />
                  <h4 className="font-medium text-gray-900 dark:text-white">
                    {action.title}
                  </h4>
                  {action.count && (
                    <span className={`ml-2 px-2 py-1 text-xs font-medium rounded-full ${statusClasses.button}`}>
                      {action.count}
                    </span>
                  )}
                </div>
              </div>
              <p className="text-sm text-gray-600 dark:text-dark-300 mb-3">
                {action.description}
              </p>
              <button className={`px-3 py-1.5 text-sm font-medium rounded-md transition-colors ${statusClasses.button}`}>
                {action.action}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default FeaturedModules;
