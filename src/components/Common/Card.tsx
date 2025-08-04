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
  const baseClasses = 'bg-white dark:bg-dark-800 rounded-2xl border transition-all duration-300';
  
  const variantClasses = {
    default: 'border-gray-100 dark:border-dark-600 shadow-md hover:shadow-lg transform hover:scale-[1.02]',
    elevated: 'border-gray-100 dark:border-dark-600 shadow-lg hover:shadow-xl transform hover:scale-[1.02]',
    outlined: 'border-gray-200 dark:border-dark-500 shadow-none hover:border-gray-300 dark:hover:border-dark-400 hover:shadow-md',
    gradient: 'border-transparent bg-gradient-to-br from-white via-gray-50 to-gray-100 dark:from-dark-800 dark:to-dark-700 shadow-md hover:shadow-lg transform hover:scale-[1.02]'
  };

  const sizeClasses = {
    sm: 'p-3',
    md: 'p-4',
    lg: 'p-6'
  };

  const headerSizeClasses = {
    sm: 'px-3 py-2',
    md: 'px-4 py-3',
    lg: 'px-6 py-4'
  };

  const bodySizeClasses = {
    sm: 'p-3',
    md: 'p-4',
    lg: 'p-6'
  };

  const hasHeader = title || subtitle || Icon;

  return (
    <div className={`${baseClasses} ${variantClasses[variant]} ${className}`}>
      {hasHeader && (
        <div className={`border-b border-gray-100 dark:border-dark-600 ${headerSizeClasses[size]} ${headerClassName}`}>
          <div className="flex items-center space-x-3">
            {Icon && (
              <div className="flex-shrink-0">
                <div className="w-10 h-10 bg-blue-50 dark:bg-blue-900/20 rounded-xl flex items-center justify-center">
                  <Icon className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                </div>
              </div>
            )}
            <div className="flex-1 min-w-0">
              {title && (
                <h3 className="text-base font-semibold text-gray-900 dark:text-white truncate">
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
