import React from 'react';
import { Users, FileText, DollarSign, Calendar, Shield, BarChart3 } from 'lucide-react';
import { Link } from 'react-router-dom';

interface Feature {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  description: string;
  link: string;
  gradient: string;
}

const features: Feature[] = [
  {
    icon: Users,
    title: 'Employee Onboarding',
    description: 'Streamline new hire processes with automated workflows',
    link: '/onboarding',
    gradient: 'from-blue-500 to-blue-600'
  },
  {
    icon: FileText,
    title: 'Immigration Management',
    description: 'Track visa status and compliance documentation',
    link: '/immigration',
    gradient: 'from-green-500 to-green-600'
  },
  {
    icon: Calendar,
    title: 'Timesheet Tracking',
    description: 'Monitor work hours and project time allocation',
    link: '/timesheets',
    gradient: 'from-purple-500 to-purple-600'
  },
  {
    icon: DollarSign,
    title: 'Financial Management',
    description: 'Manage payroll, expenses, and financial reporting',
    link: '/financials',
    gradient: 'from-yellow-500 to-yellow-600'
  },
  {
    icon: Shield,
    title: 'Compliance Tracking',
    description: 'Ensure regulatory compliance and document management',
    link: '/compliance',
    gradient: 'from-red-500 to-red-600'
  },
  {
    icon: BarChart3,
    title: 'Analytics & Reports',
    description: 'Generate insights with comprehensive reporting tools',
    link: '/dashboard',
    gradient: 'from-indigo-500 to-indigo-600'
  }
];

const FeatureShowcase: React.FC = () => {
  return (
    <div className="bg-gradient-to-br from-white via-gray-50 to-white dark:from-dark-800 dark:via-dark-700 dark:to-dark-800 rounded-2xl shadow-lg hover:shadow-xl border border-gray-100 dark:border-dark-600 p-4 transition-all duration-300">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-base font-semibold text-gray-900 dark:text-white">
          Explore Key Features
        </h3>
        <Link 
          to="/dashboard" 
          className="text-sm text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 font-medium"
        >
          View All →
        </Link>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {features.map((feature, index) => {
          const Icon = feature.icon;
          return (
            <Link
              key={index}
              to={feature.link}
              className="group block p-4 rounded-xl border border-gray-200 dark:border-dark-600 hover:shadow-medium transition-all duration-200 hover:border-blue-300 dark:hover:border-blue-500"
            >
              <div className={`w-10 h-10 bg-gradient-to-br ${feature.gradient} rounded-xl flex items-center justify-center mb-3`}>
                <Icon className="w-5 h-5 text-white" />
              </div>
              <h4 className="font-medium text-gray-900 dark:text-white mb-1 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                {feature.title}
              </h4>
              <p className="text-sm text-gray-600 dark:text-dark-300">
                {feature.description}
              </p>
            </Link>
          );
        })}
      </div>
    </div>
  );
};

export default FeatureShowcase;
