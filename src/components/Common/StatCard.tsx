import React from 'react';
import { LucideIcon } from 'lucide-react';

interface StatCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  trend?: {
    value: number;
    isPositive: boolean;
  };
  variant?: 'default' | 'gradient' | 'primary' | 'success' | 'warning';
  color?: 'blue' | 'green' | 'yellow' | 'red' | 'purple' | 'orange' | 'indigo';
  className?: string;
  onClick?: () => void;
}

const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  icon: Icon,
  trend,
  variant = 'default',
  color = 'blue',
  className = '',
  onClick
}) => {
  const getVariantClasses = () => {
    switch (variant) {
      case 'gradient':
        return 'bg-gradient-to-br from-blue-500 via-blue-600 to-blue-700 text-white shadow-xl hover:shadow-2xl transform hover:scale-105 transition-all duration-300';
      case 'primary':
        return 'bg-gradient-to-br from-blue-500 to-blue-600 text-white shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-300';
      case 'success':
        return 'bg-gradient-to-br from-green-500 to-green-600 text-white shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-300';
      case 'warning':
        return 'bg-gradient-to-br from-amber-500 to-amber-600 text-white shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-300';
      default:
        return `bg-white dark:bg-dark-800 shadow-md hover:shadow-lg border border-gray-100 dark:border-dark-600 transform hover:scale-105 transition-all duration-300`;
    }
  };

  const getTextClasses = () => {
    if (variant === 'default') {
      return {
        title: 'text-gray-600 dark:text-dark-300',
        value: 'text-gray-900 dark:text-white',
        trend: trend?.isPositive ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400',
        trendLabel: 'text-gray-500 dark:text-dark-400'
      };
    }
    return {
      title: 'text-white/80',
      value: 'text-white',
      trend: 'text-white/90',
      trendLabel: 'text-white/70'
    };
  };

  const getIconClasses = () => {
    if (variant === 'default') {
      const colorClasses = {
        blue: 'bg-blue-50 dark:bg-blue-900/20',
        green: 'bg-green-50 dark:bg-green-900/20',
        yellow: 'bg-yellow-50 dark:bg-yellow-900/20',
        red: 'bg-red-50 dark:bg-red-900/20',
        purple: 'bg-purple-50 dark:bg-purple-900/20',
        orange: 'bg-orange-50 dark:bg-orange-900/20',
        indigo: 'bg-indigo-50 dark:bg-indigo-900/20'
      };
      return `w-12 h-12 ${colorClasses[color]} rounded-xl flex items-center justify-center`;
    }
    return 'w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center';
  };

  const getIconColor = () => {
    if (variant === 'default') {
      const iconColors = {
        blue: 'text-blue-600 dark:text-blue-400',
        green: 'text-green-600 dark:text-green-400',
        yellow: 'text-yellow-600 dark:text-yellow-400',
        red: 'text-red-600 dark:text-red-400',
        purple: 'text-purple-600 dark:text-purple-400',
        orange: 'text-orange-600 dark:text-orange-400',
        indigo: 'text-indigo-600 dark:text-indigo-400'
      };
      return iconColors[color];
    }
    return 'text-white';
  };

  const textClasses = getTextClasses();

  return (
    <div 
      className={`
        ${getVariantClasses()} rounded-2xl p-4
        ${onClick ? 'cursor-pointer hover:border-gray-300' : ''} 
        ${className}
      `}
      onClick={onClick}
    >
      <div className="flex items-center justify-between">
        <div className="flex-1">
          <div className="flex items-center space-x-3">
            <div className={`${getIconClasses()} shadow-lg`}>
              <Icon className={`w-6 h-6 ${getIconColor()}`} />
            </div>
            <div>
              <p className={`text-sm font-semibold tracking-wide mb-1 ${textClasses.title}`}>{title}</p>
              <p className={`text-2xl font-bold tracking-tight ${textClasses.value}`}>{value}</p>
            </div>
          </div>
        </div>
        
        {trend && (
          <div className="flex flex-col items-end">
            <div className={`
              inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium
              ${variant === 'default' 
                ? (trend.isPositive 
                  ? 'bg-green-100 dark:bg-green-900/20 text-green-800 dark:text-green-400' 
                  : 'bg-red-100 dark:bg-red-900/20 text-red-800 dark:text-red-400')
                : 'bg-white/20 text-white'
              }
            `}>
              <span className="mr-1">
                {trend.isPositive ? '↗' : '↘'}
              </span>
              {Math.abs(trend.value)}%
            </div>
            <p className={`text-xs mt-1 ${textClasses.trendLabel}`}>vs last month</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default StatCard;
