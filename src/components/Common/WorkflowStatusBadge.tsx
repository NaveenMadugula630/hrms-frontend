import React from 'react';
import { CheckCircle, Clock, AlertCircle, Circle } from 'lucide-react';

interface WorkflowStatusBadgeProps {
  status: 'draft' | 'in_progress' | 'pending_approval' | 'completed' | 'active';
  size?: 'sm' | 'md' | 'lg';
  showIcon?: boolean;
}

const WorkflowStatusBadge: React.FC<WorkflowStatusBadgeProps> = ({ 
  status, 
  size = 'md', 
  showIcon = true 
}) => {
  const getStatusConfig = () => {
    switch (status) {
      case 'completed':
        return {
          icon: CheckCircle,
          color: 'text-green-700 bg-green-50 border-green-200',
          label: 'Completed'
        };
      case 'in_progress':
        return {
          icon: Clock,
          color: 'text-blue-700 bg-blue-50 border-blue-200',
          label: 'In Progress'
        };
      case 'pending_approval':
        return {
          icon: AlertCircle,
          color: 'text-yellow-700 bg-yellow-50 border-yellow-200',
          label: 'Pending Approval'
        };
      case 'active':
        return {
          icon: CheckCircle,
          color: 'text-green-700 bg-green-50 border-green-200',
          label: 'Active'
        };
      default:
        return {
          icon: Circle,
          color: 'text-gray-700 bg-gray-50 border-gray-200',
          label: 'Draft'
        };
    }
  };

  const getSizeClasses = () => {
    switch (size) {
      case 'sm':
        return 'px-2 py-1 text-xs';
      case 'lg':
        return 'px-4 py-2 text-sm';
      default:
        return 'px-3 py-1 text-sm';
    }
  };

  const config = getStatusConfig();
  const Icon = config.icon;

  return (
    <span className={`inline-flex items-center font-medium rounded-full border ${config.color} ${getSizeClasses()}`}>
      {showIcon && <Icon className="w-3 h-3 mr-1" />}
      {config.label}
    </span>
  );
};

export default WorkflowStatusBadge;
