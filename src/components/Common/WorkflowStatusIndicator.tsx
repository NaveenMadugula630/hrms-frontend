import React from 'react';
import { CheckCircle, Clock, AlertTriangle, XCircle } from 'lucide-react';
import { workflowService, WorkflowStatus } from '../../services/workflowService';

interface WorkflowStatusIndicatorProps {
  employeeId: string;
  module: string;
  className?: string;
}

const WorkflowStatusIndicator: React.FC<WorkflowStatusIndicatorProps> = ({
  employeeId,
  module,
  className = ''
}) => {
  const workflowState = workflowService.getWorkflowState(employeeId);
  
  if (!workflowState) {
    return null;
  }

  const moduleStatus = workflowState.moduleStates[module as keyof typeof workflowState.moduleStates];
  
  const getStatusIcon = (status: WorkflowStatus) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'in_progress':
        return <Clock className="w-4 h-4 text-blue-500" />;
      case 'pending_approval':
        return <AlertTriangle className="w-4 h-4 text-yellow-500" />;
      case 'draft':
        return <XCircle className="w-4 h-4 text-gray-400" />;
      default:
        return <XCircle className="w-4 h-4 text-gray-400" />;
    }
  };

  const getStatusColor = (status: WorkflowStatus) => {
    switch (status) {
      case 'completed':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'in_progress':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'pending_approval':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'draft':
        return 'bg-gray-100 text-gray-600 border-gray-200';
      default:
        return 'bg-gray-100 text-gray-600 border-gray-200';
    }
  };

  return (
    <div className={`inline-flex items-center space-x-2 px-2 py-1 rounded-full border text-xs font-medium ${getStatusColor(moduleStatus)} ${className}`}>
      {getStatusIcon(moduleStatus)}
      <span className="capitalize">{moduleStatus.replace('_', ' ')}</span>
    </div>
  );
};

export default WorkflowStatusIndicator;
