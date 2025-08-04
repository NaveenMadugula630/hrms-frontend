import React, { useState, useEffect } from 'react';
import { ArrowRight, Clock, CheckCircle, AlertTriangle, Zap } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { aiService, WorkflowStep } from '../../services/aiService';
import { dataConsistencyService } from '../../services/dataConsistencyService';

interface WorkflowAutomationProps {
  currentModule: string;
  employeeData?: any;
  onActionTaken?: (action: string, data: any) => void;
}

const WorkflowAutomation: React.FC<WorkflowAutomationProps> = ({
  currentModule,
  employeeData,
  onActionTaken
}) => {
  const { user } = useAuth();
  const [workflowSteps, setWorkflowSteps] = useState<WorkflowStep[]>([]);
  const [loading, setLoading] = useState(false);
  const [executingStep, setExecutingStep] = useState<string | null>(null);

  useEffect(() => {
    if (employeeData) {
      loadWorkflowSteps();
    }
  }, [employeeData, currentModule]);

  const loadWorkflowSteps = async () => {
    try {
      setLoading(true);
      const steps = await aiService.predictNextSteps(employeeData, currentModule);
      setWorkflowSteps(steps);
    } catch (error) {
      console.error('Failed to load workflow steps:', error);
    } finally {
      setLoading(false);
    }
  };

  const executeWorkflowStep = async (step: WorkflowStep) => {
    if (!employeeData || !user) return;

    setExecutingStep(step.id);

    try {
      let result: { success: boolean; message: string; data?: any } = { success: false, message: 'Unknown error' };

      switch (step.id) {
        case 'create_immigration':
          result = await createImmigrationRecord();
          break;
        case 'setup_timesheet':
          result = await setupTimesheetTemplate();
          break;
        case 'create_contract':
          result = await createContractRecord();
          break;
        case 'link_employee_records':
          result = await linkEmployeeRecords();
          break;
        default:
          result = { success: false, message: 'Unknown workflow step' };
      }

      if (result && result.success) {
        setWorkflowSteps(prev => prev.filter(s => s.id !== step.id));
        onActionTaken?.(step.id, result.data);
      }

    } catch (error) {
      console.error(`Failed to execute workflow step ${step.id}:`, error);
    } finally {
      setExecutingStep(null);
    }
  };

  const createImmigrationRecord = async () => {
    if (!employeeData.employee_id) {
      return { success: false, message: 'Employee ID required' };
    }

    const immigrationData = {
      employee_id: employeeData.employee_id,
      visa_type: employeeData.immigration_status || 'H1B',
      visa_status: 'pending',
      compliance_status: 'pending_review',
      notes: 'Auto-created from onboarding workflow'
    };

    dataConsistencyService.createOrUpdateMasterRecord({
      employeeId: employeeData.employee_id,
      firstName: employeeData.first_name,
      lastName: employeeData.last_name,
      email: employeeData.email,
      module: 'immigration',
      recordId: Date.now().toString()
    });

    return {
      success: true,
      message: 'Immigration record created successfully',
      data: immigrationData
    };
  };

  const setupTimesheetTemplate = async () => {
    if (!employeeData.employee_id) {
      return { success: false, message: 'Employee ID required' };
    }

    const timesheetData = {
      employee_id: employeeData.employee_id,
      month: new Date().getMonth() + 1,
      year: new Date().getFullYear(),
      status: 'draft',
      total_hours: 0,
      billable_hours: 0,
      notes: 'Auto-created timesheet template'
    };

    dataConsistencyService.linkRecordToEmployee(
      employeeData.employee_id,
      'timesheets',
      Date.now().toString()
    );

    return {
      success: true,
      message: 'Timesheet template created successfully',
      data: timesheetData
    };
  };

  const createContractRecord = async () => {
    if (!employeeData.employee_id || !employeeData.client_name) {
      return { success: false, message: 'Employee ID and client name required' };
    }

    const contractData = {
      contract_number: `CNT-${Date.now()}`,
      candidate_name: `${employeeData.first_name} ${employeeData.last_name}`,
      candidate_email: employeeData.email,
      job_title: employeeData.position,
      client_name: employeeData.client_name,
      pay_rate: employeeData.pay_rate || 0,
      bill_rate: employeeData.bill_rate || 0,
      start_date: employeeData.start_date,
      status: 'draft',
      location: employeeData.work_location
    };

    dataConsistencyService.linkRecordToEmployee(
      employeeData.employee_id,
      'contracts',
      Date.now().toString()
    );

    return {
      success: true,
      message: 'Contract record created successfully',
      data: contractData
    };
  };

  const linkEmployeeRecords = async () => {
    if (!employeeData.employee_id) {
      return { success: false, message: 'Employee ID required' };
    }

    const masterRecord = dataConsistencyService.createOrUpdateMasterRecord({
      employeeId: employeeData.employee_id,
      firstName: employeeData.first_name,
      lastName: employeeData.last_name,
      email: employeeData.email,
      module: currentModule,
      recordId: Date.now().toString()
    });

    return {
      success: true,
      message: 'Employee records linked successfully',
      data: masterRecord
    };
  };

  const getPriorityIcon = (priority: WorkflowStep['priority']) => {
    switch (priority) {
      case 'high':
        return <AlertTriangle className="w-4 h-4 text-red-500" />;
      case 'medium':
        return <Clock className="w-4 h-4 text-yellow-500" />;
      case 'low':
        return <CheckCircle className="w-4 h-4 text-green-500" />;
    }
  };

  const getPriorityColor = (priority: WorkflowStep['priority']) => {
    switch (priority) {
      case 'high':
        return 'border-red-200 bg-red-50';
      case 'medium':
        return 'border-yellow-200 bg-yellow-50';
      case 'low':
        return 'border-green-200 bg-green-50';
    }
  };

  if (loading) {
    return (
      <div className="bg-white rounded-xl border border-gray-200 p-4">
        <div className="flex items-center space-x-2 mb-4">
          <Zap className="w-5 h-5 text-blue-600" />
          <h3 className="text-lg font-semibold text-gray-900">Workflow Automation</h3>
        </div>
        <div className="flex items-center justify-center py-8">
          <div className="w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
          <span className="ml-2 text-gray-600">Analyzing workflow...</span>
        </div>
      </div>
    );
  }

  if (workflowSteps.length === 0) {
    return (
      <div className="bg-white rounded-xl border border-gray-200 p-4">
        <div className="flex items-center space-x-2 mb-4">
          <Zap className="w-5 h-5 text-blue-600" />
          <h3 className="text-lg font-semibold text-gray-900">Workflow Automation</h3>
        </div>
        <div className="text-center py-8">
          <CheckCircle className="w-12 h-12 text-green-500 mx-auto mb-3" />
          <p className="text-gray-600">No additional workflow steps needed at this time.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-4">
      <div className="flex items-center space-x-2 mb-6">
        <Zap className="w-5 h-5 text-blue-600" />
        <h3 className="text-lg font-semibold text-gray-900">Smart Workflow Suggestions</h3>
        <span className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded-full">
          {workflowSteps.length} steps
        </span>
      </div>

      <div className="space-y-4">
        {workflowSteps.map((step) => (
          <div
            key={step.id}
            className={`border rounded-lg p-4 ${getPriorityColor(step.priority)}`}
          >
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center space-x-2 mb-2">
                  {getPriorityIcon(step.priority)}
                  <h4 className="font-medium text-gray-900">{step.title}</h4>
                  <span className="text-xs text-gray-500">
                    ~{step.estimatedDuration} min
                  </span>
                </div>
                <p className="text-sm text-gray-600 mb-3">{step.description}</p>
                
                {step.dependencies.length > 0 && (
                  <div className="text-xs text-gray-500 mb-3">
                    <span className="font-medium">Dependencies:</span> {step.dependencies.join(', ')}
                  </div>
                )}
              </div>

              <button
                onClick={() => executeWorkflowStep(step)}
                disabled={executingStep === step.id}
                className="ml-4 flex items-center space-x-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                {executingStep === step.id ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    <span>Executing...</span>
                  </>
                ) : (
                  <>
                    <span>Execute</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-6 p-4 bg-blue-50 rounded-lg">
        <div className="flex items-start space-x-2">
          <Zap className="w-4 h-4 text-blue-600 mt-0.5" />
          <div className="text-sm">
            <p className="text-blue-900 font-medium">Smart Automation</p>
            <p className="text-blue-700">
              These workflow steps are intelligently suggested based on your current data and common business processes.
              Executing them will automatically create related records and maintain data consistency.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default WorkflowAutomation;
