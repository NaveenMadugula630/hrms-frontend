import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { consultantRecordApi } from '../../services/api';
import { generateEmployeeId } from '../../utils/employeeIdGenerator';
import { workflowService } from '../../services/workflowService';
import { useAuth } from '../../contexts/AuthContext';
import { dropdownConfigService } from '../../services/dropdownConfigService';
import TableForm from '../Common/TableForm';
import FormField from '../Common/FormField';

interface ConsultantRecordFormData {
  employee_id?: string;
  consultant_name: string;
  role: string;
  type: string;
  active: boolean;
  customer: string;
  end_client: string;
  start_date: string;
  end_date: string;
  account_manager: string;
  recruiter: string;
  team_lead: string;
  customer_poc: string;
  customer_poc_location: string;
  bill_rate: number;
  pay_rate: number;
  overhead_w2: number;
  addon_oh: number;
  margin_in_process: number;
  margin_completed: number;
  email?: string;
  phone?: string;
}

interface FormErrors {
  [key: string]: string;
}

const ConsultantRecordForm: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const isEditing = Boolean(id);

  const [formData, setFormData] = useState<ConsultantRecordFormData>({
    employee_id: '',
    consultant_name: '',
    role: '',
    type: 'W2',
    active: true,
    customer: '',
    end_client: '',
    start_date: '',
    end_date: '',
    account_manager: '',
    recruiter: '',
    team_lead: '',
    customer_poc: '',
    customer_poc_location: '',
    bill_rate: 0,
    pay_rate: 0,
    overhead_w2: 0,
    addon_oh: 0,
    margin_in_process: 0,
    margin_completed: 0,
    email: '',
    phone: ''
  });

  const [calculatedMargin, setCalculatedMargin] = useState<number>(0);
  const [dropdownOptions, setDropdownOptions] = useState<Record<string, any[]>>({});
  const [errors, setErrors] = useState<FormErrors>({});
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const margin = formData.bill_rate - (formData.pay_rate + formData.overhead_w2 + formData.addon_oh);
    setCalculatedMargin(margin);
  }, [formData.bill_rate, formData.pay_rate, formData.overhead_w2, formData.addon_oh]);

  useEffect(() => {
    const loadDropdownOptions = async () => {
      try {
        const categories = [
          'customer', 'end_client', 'account_manager', 'recruiter', 
          'team_lead', 'customer_poc', 'customer_poc_location', 'consultant_role'
        ];

        const optionsPromises = categories.map(async (category) => {
          try {
            const options = await dropdownConfigService.getOptionsWithFallback(category);
            return { category, options };
          } catch (error) {
            console.warn(`Failed to load options for ${category}:`, error);
            return { category, options: [] };
          }
        });

        const results = await Promise.all(optionsPromises);
        const optionsMap: Record<string, any[]> = {};
        
        results.forEach(({ category, options }) => {
          optionsMap[category] = options.map((opt: string) => ({
            value: opt,
            label: opt
          }));
        });

        setDropdownOptions(optionsMap);
      } catch (error) {
        console.error('Failed to load dropdown options:', error);
      }
    };

    loadDropdownOptions();
  }, []);

  useEffect(() => {
    if (isEditing && id) {
      const loadRecord = async () => {
        try {
          setLoading(true);
          const record = await consultantRecordApi.getById(parseInt(id));
          
          setFormData({
            consultant_name: record.consultant_name,
            role: record.role,
            type: record.type,
            active: record.active,
            customer: record.customer,
            end_client: record.end_client,
            start_date: record.start_date.includes('T') ? record.start_date.split('T')[0] : record.start_date,
            end_date: record.end_date.includes('T') ? record.end_date.split('T')[0] : record.end_date,
            account_manager: record.account_manager,
            recruiter: record.recruiter,
            team_lead: record.team_lead,
            customer_poc: record.customer_poc,
            customer_poc_location: record.customer_poc_location,
            bill_rate: record.bill_rate,
            pay_rate: record.pay_rate,
            overhead_w2: record.overhead_w2,
            addon_oh: record.addon_oh,
            margin_in_process: record.margin_in_process,
            margin_completed: record.margin_completed
          });
        } catch (error) {
          console.error('Failed to load consultant record:', error);
          setErrors({ general: 'Failed to load consultant record' });
        } finally {
          setLoading(false);
        }
      };

      loadRecord();
    }
  }, [isEditing, id]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    
    setFormData(prev => ({
      ...prev,
      [name]: type === 'number' ? parseFloat(value) || 0 : 
              type === 'checkbox' ? (e.target as HTMLInputElement).checked : value
    }));

    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};

    const requiredFields = [
      'consultant_name', 'role', 'type', 'customer', 'end_client',
      'start_date', 'end_date', 'account_manager', 'recruiter', 'team_lead'
    ];

    requiredFields.forEach(field => {
      if (!formData[field as keyof ConsultantRecordFormData] || 
          String(formData[field as keyof ConsultantRecordFormData]).trim() === '') {
        newErrors[field] = `${field.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())} is required`;
      }
    });

    if (formData.bill_rate && formData.bill_rate <= 0) {
      newErrors.bill_rate = 'Bill rate must be greater than 0';
    }
    if (formData.pay_rate && formData.pay_rate <= 0) {
      newErrors.pay_rate = 'Pay rate must be greater than 0';
    }
    if (formData.overhead_w2 && formData.overhead_w2 < 0) {
      newErrors.overhead_w2 = 'Overhead W2 cannot be negative';
    }
    if (formData.addon_oh && formData.addon_oh < 0) {
      newErrors.addon_oh = 'Add-on OH cannot be negative';
    }

    if (formData.start_date && formData.end_date) {
      const startDate = new Date(formData.start_date);
      const endDate = new Date(formData.end_date);
      
      if (startDate >= endDate) {
        newErrors.end_date = 'End date must be after start date';
      }
    }

    if (calculatedMargin < 0) {
      newErrors.general = 'Calculated margin is negative. Please review the rates.';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      console.log('❌ Form validation failed:', errors);
      return;
    }

    try {
      setSubmitting(true);
      
      let submitData = { ...formData };
      
      if (!isEditing && !submitData.employee_id && submitData.customer) {
        submitData.employee_id = generateEmployeeId(submitData.customer);
      }
      
      submitData = {
        ...submitData,
        start_date: new Date(formData.start_date).toISOString(),
        end_date: new Date(formData.end_date).toISOString()
      };

      console.log('🚀 Submitting consultant data:', submitData);
      console.log('📊 Validation status:', {
        hasConsultantName: !!submitData.consultant_name,
        hasCustomer: !!submitData.customer,
        hasValidRates: submitData.bill_rate > 0 && submitData.pay_rate > 0
      });

      let result;
      if (isEditing && id) {
        result = await consultantRecordApi.update(parseInt(id), submitData);
        console.log('✅ Consultant update result:', result);
      } else {
        result = await consultantRecordApi.create(submitData);
        console.log('✅ Consultant create result:', result);
        
        if (submitData.employee_id && submitData.type) {
          workflowService.triggerCrossModuleCreation({
            employee_id: submitData.employee_id,
            candidate_name: submitData.consultant_name,
            candidate_email: submitData.email || '',
            first_name: submitData.consultant_name?.split(' ')[0] || '',
            last_name: submitData.consultant_name?.split(' ').slice(1).join(' ') || '',
            email: submitData.email || '',
            phone: submitData.phone || '',
            client_name: submitData.customer,
            job_title: submitData.role,
            position: submitData.role,
            employment_type: submitData.type,
            pay_rate: submitData.pay_rate || 0,
            bill_rate: submitData.bill_rate || 0,
            start_date: submitData.start_date,
            work_location: submitData.customer_poc_location || '',
            status: 'active'
          });
          
          console.log('✅ Triggered 360-degree data flow for employee:', submitData.employee_id);
        }
      }

      navigate('/sales');
    } catch (error: any) {
      console.error('❌ Consultant submission failed:', error);
      setErrors({ 
        general: error.response?.data?.detail || 'Failed to save consultant record' 
      });
    }finally {
      setSubmitting(false);
    }
  };

  const canEditField = (fieldName: string): boolean => {
    if (!user) return false;
    
    if (user.role === 'admin') return true;
    
    if (['sales', 'hr'].includes(user.role)) {
      const financeOnlyFields = ['margin_completed', 'overhead_w2', 'addon_oh'];
      if (financeOnlyFields.includes(fieldName)) {
        return false;
      }
      return true;
    }
    
    if (user.role === 'accounts') {
      const accountsFields = ['bill_rate', 'pay_rate', 'overhead_w2', 'addon_oh', 'margin_in_process', 'margin_completed'];
      return accountsFields.includes(fieldName);
    }
    
    return false;
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="text-lg">Loading consultant record...</div>
      </div>
    );
  }

  const formFields = [
    { label: 'Employee ID', name: 'employee_id', type: 'text', required: false },
    { label: 'Consultant Name', name: 'consultant_name', type: 'text', required: true },
    { label: 'Email', name: 'email', type: 'email', required: false },
    { label: 'Phone', name: 'phone', type: 'text', required: false },
    { label: 'Role', name: 'role', type: 'smart-select', required: true, options: dropdownOptions.consultant_role || [] },
    { 
      label: 'Type', 
      name: 'type', 
      type: 'select', 
      required: true, 
      options: [
        { value: 'W2', label: 'W2' },
        { value: 'C2C', label: 'C2C' },
        { value: '1099', label: '1099' }
      ]
    },
    { 
      label: 'Active', 
      name: 'active', 
      type: 'select', 
      required: true, 
      options: [
        { value: 'true', label: 'Yes' },
        { value: 'false', label: 'No' }
      ]
    },

    { label: 'Customer', name: 'customer', type: 'smart-select', required: true, options: dropdownOptions.customer || [] },
    { label: 'End Client', name: 'end_client', type: 'smart-select', required: true, options: dropdownOptions.end_client || [] },
    { label: 'Customer POC', name: 'customer_poc', type: 'smart-select', required: false, options: dropdownOptions.customer_poc || [] },
    { label: 'Customer POC Location', name: 'customer_poc_location', type: 'smart-select', required: false, options: dropdownOptions.customer_poc_location || [] },

    { label: 'Start Date', name: 'start_date', type: 'date', required: true },
    { label: 'End Date', name: 'end_date', type: 'date', required: true },

    { label: 'Account Manager', name: 'account_manager', type: 'smart-select', required: true, options: dropdownOptions.account_manager || [] },
    { label: 'Recruiter', name: 'recruiter', type: 'smart-select', required: true, options: dropdownOptions.recruiter || [] },
    { label: 'Team Lead', name: 'team_lead', type: 'smart-select', required: true, options: dropdownOptions.team_lead || [] },

    { label: 'Bill Rate', name: 'bill_rate', type: 'number', required: true },
    { label: 'Pay Rate', name: 'pay_rate', type: 'number', required: true },
    { label: 'Overhead W2', name: 'overhead_w2', type: 'number', required: false },
    { label: 'Add-on OH', name: 'addon_oh', type: 'number', required: false },
    { label: 'Margin In Process', name: 'margin_in_process', type: 'number', required: false },
    { label: 'Margin Completed', name: 'margin_completed', type: 'number', required: false }
  ];

  return (
    <div className="max-w-6xl mx-auto p-4 sm:p-6">
      <div className="bg-white rounded-xl shadow-md consultant-form">
        <div className="px-4 sm:px-4 py-3 border-b border-gray-200">
          <h1 className="text-xl sm:text-2xl font-bold text-gray-900">
            {isEditing ? 'Edit Consultant Record' : 'New Consultant Record'}
          </h1>
          <p className="text-sm text-gray-600 mt-1">
            {isEditing ? 'Update consultant placement information' : 'Create a new consultant placement record'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="p-4 sm:p-6">
          {errors.general && (
            <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded">
              {errors.general}
            </div>
          )}

          {/* Desktop table layout */}
          <div className="hidden lg:block">
            <TableForm noForm={true}>
              {formFields.map((field) => (
                <tr key={field.name}>
                  <td className="py-2 pr-4 text-right font-medium text-gray-700 align-top w-full sm:w-1/3">
                    {field.label}
                    {field.required && <span className="text-red-500 ml-1">*</span>}
                  </td>
                  <td className="py-2 w-full sm:w-2/3">
                    <FormField
                      label=""
                      name={field.name}
                      type={field.type as any}
                      value={field.name === 'active' ? String(formData.active) : 
                             typeof formData[field.name as keyof ConsultantRecordFormData] === 'boolean' ? 
                             String(formData[field.name as keyof ConsultantRecordFormData]) :
                             formData[field.name as keyof ConsultantRecordFormData] as string | number}
                      options={field.options}
                      onChange={handleInputChange}
                      error={errors[field.name]}
                      required={field.required}
                      disabled={!canEditField(field.name)}
                      className="w-full"
                      tableMode={true}
                    />
                  </td>
                </tr>
              ))}

              {/* Calculated Margin Display - Desktop */}
              <tr>
                <td className="py-2 pr-4 text-right font-medium text-gray-700 align-top">
                  Calculated Margin
                </td>
                <td className="py-2">
                  <div className={`p-3 rounded-xl border ${calculatedMargin >= 0 ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'}`}>
                    <span className={`font-semibold text-lg ${calculatedMargin >= 0 ? 'text-green-700' : 'text-red-700'}`}>
                      ${calculatedMargin.toFixed(2)}
                    </span>
                    <span className="text-sm text-gray-600 ml-2">
                      (Bill Rate - Pay Rate - Overhead W2 - Add-on OH)
                    </span>
                  </div>
                </td>
              </tr>
            </TableForm>
          </div>

          {/* Mobile and tablet layout - stacked fields */}
          <div className="lg:hidden space-y-4">
            {formFields.map((field) => (
              <FormField
                key={field.name}
                label={field.label}
                name={field.name}
                type={field.type as any}
                value={field.name === 'active' ? String(formData.active) : 
                       typeof formData[field.name as keyof ConsultantRecordFormData] === 'boolean' ? 
                       String(formData[field.name as keyof ConsultantRecordFormData]) :
                       formData[field.name as keyof ConsultantRecordFormData] as string | number}
                options={field.options}
                onChange={handleInputChange}
                error={errors[field.name]}
                required={field.required}
                disabled={!canEditField(field.name)}
              />
            ))}

            {/* Calculated Margin Display - Mobile */}
            <div className="mt-6 p-4 rounded-xl border bg-gray-50">
              <div className="font-medium text-gray-700 mb-3 text-base">Calculated Margin</div>
              <div className={`p-3 rounded-lg border ${calculatedMargin >= 0 ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'}`}>
                <span className={`font-semibold text-lg ${calculatedMargin >= 0 ? 'text-green-700' : 'text-red-700'}`}>
                  ${calculatedMargin.toFixed(2)}
                </span>
                <div className="text-sm text-gray-600 mt-1">
                  (Bill Rate - Pay Rate - Overhead W2 - Add-on OH)
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row justify-end space-y-3 sm:space-y-0 sm:space-x-4 mt-6 pt-4 border-t border-gray-200">
            <button
              type="button"
              onClick={() => navigate('/sales')}
              className="w-full sm:w-auto px-6 py-3 text-gray-700 bg-gray-200 rounded-xl hover:bg-gray-300 transition-colors font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="w-full sm:w-auto px-6 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 disabled:opacity-50 transition-colors font-medium"
            >
              {submitting ? 'Saving...' : (isEditing ? 'Update Record' : 'Create Record')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ConsultantRecordForm;
