import React from 'react';
import { LucideIcon } from 'lucide-react';

interface CardProps {
  title?: string;
  subtitle?: string;
  icon?: LucideIcon;
  actions?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  headerClassName?: string;
  bodyClassName?: string;
  variant?: 'default' | 'elevated' | 'outlined' | 'gradient';
  size?: 'sm' | 'md' | 'lg';
}

const Card: React.FC<CardProps> = ({ 
  title, 
  subtitle,
  icon: Icon,
  actions,
  children, 
  className = '',
  headerClassName = '',
  bodyClassName = '',
  variant = 'default',
  size = 'md'
}) => {
  const baseClasses = 'bg-white dark:bg-dark-800 rounded-xl border transition-all duration-200';
  
  const variantClasses = {
    default: 'border-gray-200 dark:border-dark-600 shadow-sm hover:shadow-md',
    elevated: 'border-gray-200 dark:border-dark-600 shadow-lg hover:shadow-xl',
    outlined: 'border-gray-300 dark:border-dark-500 shadow-none hover:border-gray-400 dark:hover:border-dark-400',
    gradient: 'border-transparent bg-gradient-to-br from-white to-gray-50 dark:from-dark-800 dark:to-dark-700 shadow-sm hover:shadow-md'
  };

  const sizeClasses = {
    sm: 'p-4',
    md: 'p-6',
    lg: 'p-8'
  };

  const headerSizeClasses = {
    sm: 'px-3 py-3',
    md: 'px-6 py-5',
    lg: 'px-8 py-6'
  };

  const bodySizeClasses = {
    sm: 'p-4',
    md: 'p-6',
    lg: 'p-8'
  };

  const hasHeader = title || subtitle || Icon;

  return (
    <div className={`${baseClasses} ${variantClasses[variant]} ${className}`}>
      {hasHeader && (
        <div className={`border-b border-gray-100 dark:border-dark-600 ${headerSizeClasses[size]} ${headerClassName}`}>
          <div className="flex items-center space-x-3">
            {Icon && (
              <div className="flex-shrink-0">
                <div className="w-10 h-10 bg-blue-50 dark:bg-blue-900/20 rounded-lg flex items-center justify-center">
                  <Icon className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                </div>
              </div>
            )}
            <div className="flex-1 min-w-0">
              {title && (
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white truncate">
                  {title}
                </h3>
              )}
              {subtitle && (
                <p className="text-sm text-gray-500 dark:text-dark-300 mt-1">
                  {subtitle}
                </p>
              )}
            </div>
            {actions && (
              <div className="flex-shrink-0 ml-4">
                {actions}
              </div>
            )}
          </div>
        </div>
      )}
      <div className={`${hasHeader ? bodySizeClasses[size] : sizeClasses[size]} ${bodyClassName}`}>
        {children}
      </div>
    </div>
  );
};

export default Card;
