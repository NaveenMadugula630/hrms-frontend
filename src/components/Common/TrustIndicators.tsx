import React from 'react';
import { Shield, Users, Clock, Award } from 'lucide-react';

interface TrustIndicator {
  icon: React.ComponentType<{ className?: string }>;
  value: string;
  label: string;
}

const trustIndicators: TrustIndicator[] = [
  {
    icon: Users,
    value: '500+',
    label: 'Companies Trust Us'
  },
  {
    icon: Shield,
    value: '99.9%',
    label: 'Uptime Guarantee'
  },
  {
    icon: Clock,
    value: '24/7',
    label: 'Support Available'
  },
  {
    icon: Award,
    value: 'SOC 2',
    label: 'Compliant'
  }
];

const TrustIndicators: React.FC = () => {
  return (
    <div className="bg-gradient-to-br from-white via-gray-50 to-white dark:from-dark-800 dark:via-dark-700 dark:to-dark-800 rounded-2xl shadow-lg hover:shadow-xl border border-gray-100 dark:border-dark-600 p-4 transform hover:scale-[1.02] transition-all duration-300">
      <h3 className="text-base font-semibold text-gray-900 dark:text-white mb-3">
        Trusted by Enterprise Teams
      </h3>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {trustIndicators.map((indicator, index) => {
          const Icon = indicator.icon;
          return (
            <div key={index} className="text-center">
              <div className="w-12 h-12 bg-blue-50 dark:bg-blue-900/20 rounded-xl flex items-center justify-center mx-auto mb-2">
                <Icon className="w-6 h-6 text-blue-600 dark:text-blue-400" />
              </div>
              <div className="text-lg font-bold text-gray-900 dark:text-white">
                {indicator.value}
              </div>
              <div className="text-sm text-gray-600 dark:text-dark-300">
                {indicator.label}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default TrustIndicators;
