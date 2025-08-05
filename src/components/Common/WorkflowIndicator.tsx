import React from 'react';
import { CheckCircle, Clock, AlertCircle, Circle } from 'lucide-react';
import { workflowService, WorkflowState } from '../../services/workflowService';

interface WorkflowIndicatorProps {
  employeeId: string;
  className?: string;
}

const WorkflowIndicator: React.FC<WorkflowIndicatorProps> = ({ employeeId, className = '' }) => {
  const [workflowState, setWorkflowState] = React.useState<WorkflowState | null>(null);

  React.useEffect(() => {
    const state = workflowService.getWorkflowState(employeeId);
    setWorkflowState(state);
  }, [employeeId]);

  if (!workflowState) {
    return null;
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="w-3 h-3 text-green-500" />;
      case 'in_progress':
        return <Clock className="w-3 h-3 text-blue-500" />;
      case 'pending_approval':
        return <AlertCircle className="w-3 h-3 text-yellow-500" />;
      default:
        return <Circle className="w-3 h-3 text-gray-300" />;
    }
  };

  const { moduleStates, employmentType } = workflowState;

  return (
    <div className={`inline-flex items-center space-x-2 text-xs ${className}`}>
      <span className="font-medium text-gray-700">{employmentType} Workflow:</span>
      <div className="flex items-center space-x-1">
        {getStatusIcon(moduleStates.sales)}
        <span>Sales</span>
      </div>
      {employmentType === 'W2' && (
        <>
          <div className="flex items-center space-x-1">
            {getStatusIcon(moduleStates.hr)}
            <span>HR</span>
          </div>
          <div className="flex items-center space-x-1">
            {getStatusIcon(moduleStates.contracts)}
            <span>Contracts</span>
          </div>
          <div className="flex items-center space-x-1">
            {getStatusIcon(moduleStates.immigration)}
            <span>Immigration</span>
          </div>
        </>
      )}
      {(employmentType === 'C2C' || employmentType === '1099') && (
        <>
          <div className="flex items-center space-x-1">
            {getStatusIcon(moduleStates.contracts)}
            <span>Contracts</span>
          </div>
          <div className="flex items-center space-x-1">
            {getStatusIcon(moduleStates.immigration)}
            <span>Immigration</span>
          </div>
          <div className="flex items-center space-x-1">
            {getStatusIcon(moduleStates.ceo)}
            <span>CEO</span>
          </div>
        </>
      )}
    </div>
  );
};

export default WorkflowIndicator;
