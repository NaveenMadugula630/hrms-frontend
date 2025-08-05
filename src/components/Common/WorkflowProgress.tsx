import React from 'react';
import { CheckCircle, Clock, AlertCircle } from 'lucide-react';
import { workflowService, WorkflowState } from '../../services/workflowService';

interface WorkflowProgressProps {
  employeeId: string;
  className?: string;
}

const WorkflowProgress: React.FC<WorkflowProgressProps> = ({ employeeId, className = '' }) => {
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
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'in_progress':
        return <Clock className="w-4 h-4 text-blue-500" />;
      case 'pending_approval':
        return <AlertCircle className="w-4 h-4 text-yellow-500" />;
      default:
        return <div className="w-4 h-4 rounded-full bg-gray-300" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'text-green-700 bg-green-50 border-green-200';
      case 'in_progress':
        return 'text-blue-700 bg-blue-50 border-blue-200';
      case 'pending_approval':
        return 'text-yellow-700 bg-yellow-50 border-yellow-200';
      default:
        return 'text-gray-700 bg-gray-50 border-gray-200';
    }
  };

  const { moduleStates, employmentType } = workflowState;

  const getModuleSteps = () => {
    if (employmentType === 'W2') {
      return [
        { name: 'Sales', status: moduleStates.sales },
        { name: 'HR', status: moduleStates.hr },
        { name: 'Contracts', status: moduleStates.contracts },
        { name: 'Immigration', status: moduleStates.immigration },
        { name: 'Timesheets', status: moduleStates.timesheets },
        { name: 'Financials', status: moduleStates.financials },
        { name: 'Compliance', status: moduleStates.compliance }
      ];
    } else {
      return [
        { name: 'Sales', status: moduleStates.sales },
        { name: 'Contracts', status: moduleStates.contracts },
        { name: 'Immigration', status: moduleStates.immigration },
        { name: 'CEO', status: moduleStates.ceo },
        { name: 'Timesheets', status: moduleStates.timesheets },
        { name: 'Financials', status: moduleStates.financials },
        { name: 'Compliance', status: moduleStates.compliance }
      ];
    }
  };

  return (
    <div className={`bg-white rounded-lg border border-gray-200 p-4 ${className}`}>
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-medium text-gray-900">Workflow Progress</h3>
        <span className={`px-2 py-1 text-xs font-medium rounded-full border ${getStatusColor(workflowState.currentStatus)}`}>
          {employmentType} - {workflowState.currentStatus.replace('_', ' ').toUpperCase()}
        </span>
      </div>
      
      <div className="space-y-2">
        {getModuleSteps().map((step) => (
          <div key={step.name} className="flex items-center space-x-3">
            {getStatusIcon(step.status)}
            <span className="text-sm text-gray-700 flex-1">{step.name}</span>
            <span className={`px-2 py-1 text-xs font-medium rounded border ${getStatusColor(step.status)}`}>
              {step.status.replace('_', ' ')}
            </span>
          </div>
        ))}
      </div>
      
      {employmentType === 'W2' && (
        <div className="mt-3 p-2 bg-blue-50 border border-blue-200 rounded text-xs text-blue-700">
          <strong>W2 Parallel Processing:</strong> HR, Contracts, and Immigration work simultaneously
        </div>
      )}
      
      {(employmentType === 'C2C' || employmentType === '1099') && (
        <div className="mt-3 p-2 bg-green-50 border border-green-200 rounded text-xs text-green-700">
          <strong>{employmentType} Direct Processing:</strong> Streamlined workflow bypassing HR module
        </div>
      )}
    </div>
  );
};

export default WorkflowProgress;
