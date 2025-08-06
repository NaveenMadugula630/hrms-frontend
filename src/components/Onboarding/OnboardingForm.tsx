import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Save, ArrowLeft } from 'lucide-react';
import { onboardingApi } from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';
import { dropdownConfigService } from '../../services/dropdownConfigService';
import TableForm from '../Common/TableForm';
import FormField from '../Common/FormField';
import PredictiveInsights from '../Common/PredictiveInsights';
import WorkflowAutomation from '../Common/WorkflowAutomation';
import ContextualAssistant from '../Common/ContextualAssistant';
import { workflowService } from '../../services/workflowService';
import { generateEmployeeId } from '../../utils/employeeIdGenerator';

interface OnboardingFormData {
  employee_id: string;
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  address: string;
  emergency_contact: string;
  emergency_phone: string;
  recruiter_name: string;
  team_lead: string;
  department: string;
  position: string;
  client_name: string;
  project_name: string;
  account_manager: string;
  immigration_status: string;
  work_location: string;
  employment_type: string;
  bill_rate: number;
  pay_rate: number;
  start_date: string;
  equipment_assigned: string[];
  status?: string;
  onboarding_status?: string;
}

const OnboardingForm: React.FC = () => {
  const { employeeId } = useParams<{ employeeId?: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const isEditing = !!employeeId;
  
  const [formData, setFormData] = useState<OnboardingFormData>({
    employee_id: '',
    first_name: '',
    last_name: '',
    email: '',
    phone: '',
    address: '',
    emergency_contact: '',
    emergency_phone: '',
    recruiter_name: '',
    team_lead: '',
    department: '',
    position: '',
    client_name: '',
    project_name: '',
    account_manager: '',
    immigration_status: '',
    work_location: '',
    employment_type: '',
    bill_rate: 0,
    pay_rate: 0,
    start_date: '',
    equipment_assigned: [],
    status: 'draft',
    onboarding_status: 'draft',
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [dropdownOptions, setDropdownOptions] = useState({
    recruiters: [] as { value: string; label: string }[],
    departments: [] as { value: string; label: string }[],
    positions: [] as { value: string; label: string }[],
    team_leads: [] as { value: string; label: string }[],
    clients: [] as { value: string; label: string }[],
    account_managers: [] as { value: string; label: string }[],
    immigration_statuses: [] as { value: string; label: string }[],
    work_locations: [] as { value: string; label: string }[],
    employment_types: [] as { value: string; label: string }[],
  });

  const canEdit = user?.role === 'spoc' || user?.role === 'hr' || user?.role === 'admin';
  const canView = canEdit || user?.role === 'recruiter';

  useEffect(() => {
    if (!canView) {
      navigate('/dashboard');
      return;
    }

    const loadDropdownOptions = async () => {
      try {
        const [recruiters, departments, positions, teamLeads, clients, accountManagers, immigrationStatuses, workLocations, employmentTypes] = await Promise.all([
          dropdownConfigService.getOptionsWithFallback('recruiter'),
          dropdownConfigService.getOptionsWithFallback('department'),
          dropdownConfigService.getOptionsWithFallback('position'),
          dropdownConfigService.getOptionsWithFallback('team_lead'),
          dropdownConfigService.getOptionsWithFallback('client_name'),
          dropdownConfigService.getOptionsWithFallback('account_manager'),
          dropdownConfigService.getOptionsWithFallback('immigration_status'),
          dropdownConfigService.getOptionsWithFallback('work_location'),
          dropdownConfigService.getOptionsWithFallback('employment_type'),
        ]);

        setDropdownOptions({
          recruiters: Array.isArray(recruiters) ? recruiters.map((r: any) => ({ value: r.value, label: r.value })) : [],
          departments: Array.isArray(departments) ? departments.map((d: any) => ({ value: d.value, label: d.value })) : [],
          positions: Array.isArray(positions) ? positions.map((p: any) => ({ value: p.value, label: p.value })) : [],
          team_leads: Array.isArray(teamLeads) ? teamLeads.map((t: any) => ({ value: t.value, label: t.value })) : [],
          clients: Array.isArray(clients) ? clients.map((c: any) => ({ value: c.value, label: c.value })) : [],
          account_managers: Array.isArray(accountManagers) ? accountManagers.map((a: any) => ({ value: a.value, label: a.value })) : [],
          immigration_statuses: Array.isArray(immigrationStatuses) ? immigrationStatuses.map((i: any) => ({ value: i.value, label: i.value })) : [],
          work_locations: Array.isArray(workLocations) ? workLocations.map((w: any) => ({ value: w.value, label: w.value })) : [],
          employment_types: Array.isArray(employmentTypes) ? employmentTypes.map((e: any) => ({ value: e.value, label: e.value })) : [],
        });
      } catch (error) {
        console.error('Failed to load dropdown options:', error);
        setDropdownOptions({
          recruiters: [],
          departments: [],
          positions: [],
          team_leads: [],
          clients: [],
          account_managers: [],
          immigration_statuses: [],
          work_locations: [],
          employment_types: [],
        });
      }
    };

    loadDropdownOptions();

    if (isEditing && employeeId) {
      const loadEmployee = async () => {
        try {
          setLoading(true);
          const employee = await onboardingApi.getById(employeeId);
          setFormData({
            employee_id: employee.employee_id,
            first_name: employee.first_name,
            last_name: employee.last_name,
            email: employee.email,
            phone: employee.phone,
            address: employee.address,
            emergency_contact: employee.emergency_contact,
            emergency_phone: employee.emergency_phone,
            recruiter_name: employee.recruiter_name,
            team_lead: employee.team_lead,
            department: employee.department,
            position: employee.position,
            client_name: employee.client_name || '',
            project_name: employee.project_name || '',
            account_manager: employee.account_manager || '',
            immigration_status: employee.immigration_status || '',
            work_location: employee.work_location || '',
            employment_type: employee.employment_type || '',
            bill_rate: employee.bill_rate || 0,
            pay_rate: employee.pay_rate || 0,
            start_date: employee.start_date.split('T')[0],
            equipment_assigned: employee.equipment_assigned || [],
          });
        } catch (error) {
          setError('Failed to load employee data');
        } finally {
          setLoading(false);
        }
      };

      loadEmployee();
    }
  }, [employeeId, isEditing, canView, navigate]);

  const handleChange = async (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    const numericValue = ['bill_rate', 'pay_rate'].includes(name) ? parseFloat(value) || 0 : value;
    
    setFormData(prev => ({
      ...prev,
      [name]: numericValue,
    }));

    if (name === 'client_name' && value && !isEditing && !formData.employee_id) {
      try {
        const { generateEmployeeId } = await import('../../utils/employeeIdGenerator');
        const newEmployeeId = generateEmployeeId(value);
        setFormData(prev => ({
          ...prev,
          employee_id: newEmployeeId
        }));
        console.log('✅ Auto-generated employee ID:', newEmployeeId, 'for client:', value);
      } catch (error) {
        console.error('❌ Failed to generate employee ID:', error);
      }
    }

    const dropdownFields = [
      'recruiter_name', 'department', 'position', 'team_lead', 
      'client_name', 'account_manager', 'immigration_status', 
      'work_location', 'employment_type'
    ];
    
    if (dropdownFields.includes(name) && value) {
      const category = name.replace('_name', '');
      dropdownConfigService.addOption(category, value);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canEdit) {
      setError('You do not have permission to edit onboarding records');
      return;
    }

    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const submitData = {
        ...formData,
        employee_id: formData.employee_id || generateEmployeeId(formData.client_name || 'DEFAULT'),
        start_date: new Date(formData.start_date).toISOString(),
      };

      if (!isEditing && submitData.employee_id && submitData.employment_type) {
        workflowService.triggerCrossModuleCreation({
          employee_id: submitData.employee_id,
          candidate_name: `${submitData.first_name} ${submitData.last_name}`,
          candidate_email: submitData.email,
          first_name: submitData.first_name,
          last_name: submitData.last_name,
          email: submitData.email,
          phone: submitData.phone,
          client_name: submitData.client_name,
          job_title: submitData.position,
          position: submitData.position,
          employment_type: submitData.employment_type,
          pay_rate: submitData.pay_rate || 0,
          bill_rate: submitData.bill_rate || 0,
          start_date: submitData.start_date,
          work_location: submitData.work_location,
          status: 'active'
        });
        
        console.log('✅ Triggered 360-degree data flow from HR Module for employee:', submitData.employee_id);
        console.log(`🔄 ${submitData.employment_type === 'W2' ? 'PARALLEL (HR+Contracts+Immigration simultaneous)' : 'DIRECT (skip HR module)'} workflow initiated for ${submitData.employment_type} employee`);
      }

      console.log('🚀 Submitting onboarding data:', submitData);
      console.log('📊 Form validation status:', {
        hasEmployeeId: !!submitData.employee_id,
        hasClientName: !!submitData.client_name,
        hasRequiredFields: !!(submitData.first_name && submitData.last_name && submitData.email)
      });

      if (isEditing) {
        const result = await onboardingApi.updateStatus(employeeId!, 'in_progress');
        console.log('✅ Update result:', result);
        
        if (formData.onboarding_status === 'completed') {
          workflowService.updateModuleStatus(employeeId!, 'hr', 'completed');
        } else {
          workflowService.updateModuleStatus(employeeId!, 'hr', 'in_progress');
        }
      } else {
        const result = await onboardingApi.create(submitData);
        console.log('✅ Create result:', result);
        
        const { dataConsistencyService } = await import('../../services/dataConsistencyService');
        dataConsistencyService.createOrUpdateMasterRecord({
          employeeId: submitData.employee_id,
          firstName: submitData.first_name,
          lastName: submitData.last_name,
          email: submitData.email,
          module: 'onboarding',
          recordId: result.id?.toString() || Date.now().toString()
        });
        
        if (submitData.employment_type) {
          workflowService.createWorkflowState(submitData.employee_id, submitData.employment_type as any);
        }
      }

      setSuccess(isEditing ? 'Employee updated successfully' : 'Employee created successfully');
      setTimeout(() => navigate('/onboarding'), 2000);
    } catch (error: any) {
      console.error('❌ Onboarding submission failed:', error);
      const errorMessage = error.response?.data?.detail;
      if (typeof errorMessage === 'string') {
        setError(errorMessage);
      } else if (Array.isArray(errorMessage)) {
        setError(errorMessage.map(e => e.msg || e.message || String(e)).join(', '));
      } else if (typeof errorMessage === 'object' && errorMessage !== null) {
        setError(errorMessage.msg || errorMessage.message || JSON.stringify(errorMessage));
      } else {
        setError('Failed to save employee data');
      }
    } finally {
      setLoading(false);
    }
  };

  if (!canView) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-sm text-red-600">Access Denied: You do not have permission to view this page</div>
      </div>
    );
  }

  if (loading && isEditing) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-sm text-gray-600">Loading employee data...</div>
      </div>
    );
  }

  return (
    <div className="space-y-4 onboarding-form">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <button
            onClick={() => navigate('/onboarding')}
            className="btn-secondary"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to List
          </button>
          <h1 className="text-lg font-bold text-gray-900">
            {isEditing ? 'Edit Employee - HR Module' : 'New Employee - HR Module'}
          </h1>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
          {error}
        </div>
      )}

      {success && (
        <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded">
          {success}
        </div>
      )}

      <TableForm onSubmit={handleSubmit}>
        <FormField
          label="Employee ID"
          name="employee_id"
          type="text"
          value={formData.employee_id}
          onChange={handleChange}
          required
          disabled={isEditing || !canEdit}
          placeholder="Enter unique employee ID"
        />

        <FormField
          label="First Name"
          name="first_name"
          type="text"
          value={formData.first_name}
          onChange={handleChange}
          required
          readOnly={!canEdit}
          placeholder="Enter first name"
        />

        <FormField
          label="Last Name"
          name="last_name"
          type="text"
          value={formData.last_name}
          onChange={handleChange}
          required
          readOnly={!canEdit}
          placeholder="Enter last name"
        />

        <FormField
          label="Email"
          name="email"
          type="email"
          value={formData.email}
          onChange={handleChange}
          required
          readOnly={!canEdit}
          placeholder="Enter email address"
        />

        <FormField
          label="Phone"
          name="phone"
          type="text"
          value={formData.phone}
          onChange={handleChange}
          required
          readOnly={!canEdit}
          placeholder="Enter phone number"
        />

        <FormField
          label="Address"
          name="address"
          type="textarea"
          value={formData.address}
          onChange={handleChange}
          required
          readOnly={!canEdit}
          placeholder="Enter full address"
          rows={3}
        />

        <FormField
          label="Emergency Contact"
          name="emergency_contact"
          type="text"
          value={formData.emergency_contact}
          onChange={handleChange}
          required
          readOnly={!canEdit}
          placeholder="Enter emergency contact name"
        />

        <FormField
          label="Emergency Phone"
          name="emergency_phone"
          type="text"
          value={formData.emergency_phone}
          onChange={handleChange}
          required
          readOnly={!canEdit}
          placeholder="Enter emergency contact phone"
        />

        <FormField
          label="Recruiter Name"
          name="recruiter_name"
          type="smart-select"
          value={formData.recruiter_name}
          options={dropdownOptions.recruiters}
          onChange={handleChange}
          required
          readOnly={!canEdit}
        />

        <FormField
          label="Team Lead"
          name="team_lead"
          type="smart-select"
          value={formData.team_lead}
          options={dropdownOptions.team_leads}
          onChange={handleChange}
          required
          readOnly={!canEdit}
        />

        <FormField
          label="Department"
          name="department"
          type="smart-select"
          value={formData.department}
          options={dropdownOptions.departments}
          onChange={handleChange}
          required
          readOnly={!canEdit}
        />

        <FormField
          label="Position"
          name="position"
          type="smart-select"
          value={formData.position}
          options={dropdownOptions.positions}
          onChange={handleChange}
          required
          readOnly={!canEdit}
        />

        <FormField
          label="Client Name"
          name="client_name"
          type="smart-select"
          value={formData.client_name}
          options={dropdownOptions.clients}
          onChange={handleChange}
          required
          readOnly={!canEdit}
        />

        <FormField
          label="Project Name"
          name="project_name"
          type="text"
          value={formData.project_name}
          onChange={handleChange}
          required
          readOnly={!canEdit}
          placeholder="Enter project name"
        />

        <FormField
          label="Account Manager"
          name="account_manager"
          type="smart-select"
          value={formData.account_manager}
          options={dropdownOptions.account_managers}
          onChange={handleChange}
          required
          readOnly={!canEdit}
        />

        <FormField
          label="Immigration Status"
          name="immigration_status"
          type="smart-select"
          value={formData.immigration_status}
          options={dropdownOptions.immigration_statuses}
          onChange={handleChange}
          required
          readOnly={!canEdit}
        />

        <FormField
          label="Work Location"
          name="work_location"
          type="smart-select"
          value={formData.work_location}
          options={dropdownOptions.work_locations}
          onChange={handleChange}
          required
          readOnly={!canEdit}
        />

        <FormField
          label="Employment Type"
          name="employment_type"
          type="smart-select"
          value={formData.employment_type}
          options={dropdownOptions.employment_types}
          onChange={handleChange}
          required
          readOnly={!canEdit}
        />

        <FormField
          label="Bill Rate"
          name="bill_rate"
          type="number"
          value={formData.bill_rate.toString()}
          onChange={handleChange}
          required
          readOnly={!canEdit}
          placeholder="Enter bill rate per hour"
        />

        <FormField
          label="Pay Rate"
          name="pay_rate"
          type="number"
          value={formData.pay_rate.toString()}
          onChange={handleChange}
          required
          readOnly={!canEdit}
          placeholder="Enter pay rate per hour"
        />

        <FormField
          label="Start Date"
          name="start_date"
          type="date"
          value={formData.start_date}
          onChange={handleChange}
          required
          readOnly={!canEdit}
        />

        <FormField
          label="Onboarding Status"
          name="onboarding_status"
          type="smart-select"
          value={formData.onboarding_status || 'draft'}
          options={[
            { value: 'draft', label: 'Draft' },
            { value: 'in_progress', label: 'In Progress' },
            { value: 'completed', label: 'Completed' }
          ]}
          onChange={handleChange}
          required
          readOnly={!canEdit}
        />

        {canEdit && (
          <tr>
            <td></td>
            <td>
              <button
                type="submit"
                disabled={loading}
                className="btn-primary"
              >
                <Save className="w-4 h-4 mr-2" />
                {loading ? 'Saving...' : (isEditing ? 'Update Employee' : 'Create Employee')}
              </button>
            </td>
          </tr>
        )}
      </TableForm>

      {formData.employee_id && (
        <div className="mt-6 space-y-6">
          <PredictiveInsights 
            userRole="user" 
            moduleData={[formData]} 
            currentModule="onboarding" 
          />
          
          <WorkflowAutomation 
            currentModule="onboarding" 
            employeeData={formData}
            onActionTaken={(action, data) => {
              console.log(`Workflow action taken: ${action}`, data);
            }}
          />
        </div>
      )}

      <ContextualAssistant 
        currentModule="onboarding" 
        currentPage="form" 
        contextData={formData} 
      />
    </div>
  );
};

export default OnboardingForm;
