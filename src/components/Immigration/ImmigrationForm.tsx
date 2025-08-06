import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Upload, AlertTriangle, CheckCircle } from 'lucide-react';
import { immigrationApi } from '../../services/api';
import { workflowService } from '../../services/workflowService';
import { useAuth } from '../../contexts/AuthContext';
import { dropdownConfigService } from '../../services/dropdownConfigService';
import FormField from '../Common/FormField';
import PredictiveInsights from '../Common/PredictiveInsights';
import ContextualAssistant from '../Common/ContextualAssistant';

const ImmigrationForm: React.FC = () => {
  const navigate = useNavigate();
  const { immigrationId } = useParams();
  const { user, canEditModule, hasModuleAccess } = useAuth();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const [visaTypes, setVisaTypes] = useState<string[]>([]);
  const [sponsorCompanies, setSponsorCompanies] = useState<string[]>([]);

  const canEdit = canEditModule('immigration');
  const canView = hasModuleAccess('immigration');

  const [formData, setFormData] = useState({
    employee_id: '',
    visa_type: '',
    visa_number: '',
    visa_status: 'pending' as const,
    issue_date: '',
    expiration_date: '',
    sponsor_company: '',
    compliance_status: 'pending_review' as const,
    document_path: '',
    alert_sent: false,
    notes: ''
  });

  useEffect(() => {
    const loadDropdownOptions = async () => {
      try {
        const [visaTypesData, sponsorData] = await Promise.all([
          dropdownConfigService.getOptionsWithFallback('visa_type'),
          dropdownConfigService.getOptionsWithFallback('sponsor_company')
        ]);
        setVisaTypes(visaTypesData);
        setSponsorCompanies(sponsorData);
      } catch (error) {
        console.error('Failed to load dropdown options:', error);
      }
    };

    loadDropdownOptions();
  }, []);

  useEffect(() => {
    if (immigrationId) {
      const fetchImmigration = async () => {
        try {
          setLoading(true);
          const data = await immigrationApi.getById(parseInt(immigrationId));
          setFormData({
            employee_id: data.employee_id || '',
            visa_type: data.visa_type || '',
            visa_number: data.visa_number || '',
            visa_status: data.visa_status || 'pending',
            issue_date: data.issue_date || '',
            expiration_date: data.expiration_date || '',
            sponsor_company: data.sponsor_company || '',
            compliance_status: data.compliance_status || 'pending_review',
            document_path: data.document_path || '',
            alert_sent: data.alert_sent || false,
            notes: data.notes || ''
          });
        } catch (error) {
          console.error('Failed to fetch immigration record:', error);
          setError('Failed to load immigration record');
        } finally {
          setLoading(false);
        }
      };

      fetchImmigration();
    }
  }, [immigrationId]);

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    setError('');
    setSuccess('');

    if (field === 'visa_type' && !visaTypes.includes(value) && value.trim()) {
      dropdownConfigService.addOption('visa_type', value.trim());
    }
    if (field === 'sponsor_company' && !sponsorCompanies.includes(value) && value.trim()) {
      dropdownConfigService.addOption('sponsor_company', value.trim());
    }
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setFormData(prev => ({ ...prev, document_path: file.name }));
    }
  };

  const isExpiringWithin30Days = () => {
    if (!formData.expiration_date) return false;
    const expiry = new Date(formData.expiration_date);
    const today = new Date();
    const thirtyDaysFromNow = new Date(today.getTime() + (30 * 24 * 60 * 60 * 1000));
    return expiry <= thirtyDaysFromNow && expiry >= today;
  };

  const isExpired = () => {
    if (!formData.expiration_date) return false;
    const expiry = new Date(formData.expiration_date);
    const today = new Date();
    return expiry < today;
  };

  const handleSaveDraft = async () => {
    if (!canEdit) {
      setError('You do not have permission to edit immigration records');
      return;
    }

    if (!formData.employee_id) {
      setError('Employee ID is required');
      return;
    }

    try {
      setLoading(true);
      setError('');
      
      const saveData = {
        ...formData,
        visa_status: formData.visa_status || 'pending',
        compliance_status: formData.compliance_status || 'pending_review'
      };
      
      if (immigrationId) {
        const result = await immigrationApi.update(parseInt(immigrationId), saveData);
        console.log('Immigration update result:', result);
        setSuccess('Immigration record updated successfully');
        
        if (formData.employee_id) {
          workflowService.updateModuleStatus(formData.employee_id, 'immigration', 'in_progress');
        }
      } else {
        const result = await immigrationApi.create(saveData);
        console.log('Immigration create result:', result);
        setSuccess('Immigration record created successfully');
        
        if (formData.employee_id) {
          workflowService.updateModuleStatus(formData.employee_id, 'immigration', 'in_progress');
        }
      }
      
      setTimeout(() => {
        navigate('/immigration');
      }, 2000);
    } catch (error) {
      console.error('Failed to save immigration record:', error);
      setError(`Failed to save immigration record: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async () => {
    if (!canEdit) {
      setError('You do not have permission to edit immigration records');
      return;
    }

    if (!formData.employee_id || !formData.visa_type || !formData.expiration_date) {
      setError('Please fill in all required fields: Employee ID, Visa Type, and Expiry Date');
      return;
    }

    try {
      setLoading(true);
      setError('');
      
      const submitData = { 
        ...formData, 
        visa_status: 'active' as const,
        compliance_status: 'compliant' as const
      };
      
      if (immigrationId) {
        const result = await immigrationApi.update(parseInt(immigrationId), submitData);
        console.log('Immigration submit update result:', result);
      } else {
        const result = await immigrationApi.create(submitData);
        console.log('Immigration submit create result:', result);
      }
      
      if (submitData.employee_id) {
        workflowService.updateModuleStatus(submitData.employee_id, 'immigration', 'completed');
      }
      
      setSuccess('Immigration record submitted successfully');
      setTimeout(() => navigate('/immigration'), 2000);
    } catch (error) {
      console.error('Failed to submit immigration record:', error);
      setError(`Failed to submit immigration record: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setLoading(false);
    }
  };

  if (!canView) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-sm text-red-600">You do not have permission to view immigration records</div>
      </div>
    );
  }

  return (
    <div className="space-y-4 immigration-form">
      <div className="flex items-center space-x-4">
        <button
          onClick={() => navigate('/immigration')}
          className="flex items-center text-gray-600 hover:text-gray-900"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to List
        </button>
        <h1 className="text-lg font-bold text-gray-900">
          {immigrationId ? 'Edit Immigration Record' : 'New Immigration Record'}
        </h1>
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

      {/* Expiration Alert */}
      {formData.expiration_date && (
        <>
          {isExpired() && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded flex items-center">
              <AlertTriangle className="w-5 h-5 mr-2" />
              <strong>Alert:</strong> This visa has expired and requires immediate attention.
            </div>
          )}
          {isExpiringWithin30Days() && !isExpired() && (
            <div className="bg-yellow-50 border border-yellow-200 text-yellow-700 px-4 py-3 rounded flex items-center">
              <AlertTriangle className="w-5 h-5 mr-2" />
              <strong>Alert:</strong> This visa expires within 30 days. Please take action soon.
            </div>
          )}
        </>
      )}

      <div className="table-form">
        <div className="px-4 py-3 border-b border-gray-200">
          <h3 className="text-base font-medium text-gray-900">Immigration Information</h3>
        </div>

        <table>
          <tbody>
            <FormField
              label="Employee ID"
              name="employee_id"
              type="text"
              value={formData.employee_id}
              onChange={(e) => handleInputChange('employee_id', e.target.value)}
              required
              disabled={!canEdit}
              placeholder="Enter employee ID"
            />

            <FormField
              label="Visa Type"
              name="visa_type"
              type="select"
              value={formData.visa_type}
              onChange={(e) => handleInputChange('visa_type', e.target.value)}
              options={[
                { value: '', label: 'Select visa type' },
                ...visaTypes.map(type => ({ value: type, label: type }))
              ]}
              required
              disabled={!canEdit}
            />

            <FormField
              label="Visa Number"
              name="visa_number"
              type="text"
              value={formData.visa_number}
              onChange={(e) => handleInputChange('visa_number', e.target.value)}
              disabled={!canEdit}
              placeholder="Enter visa number"
            />

            <FormField
              label="Visa Status"
              name="visa_status"
              type="select"
              value={formData.visa_status}
              onChange={(e) => handleInputChange('visa_status', e.target.value)}
              options={[
                { value: 'pending', label: 'Pending' },
                { value: 'active', label: 'Active' },
                { value: 'expired', label: 'Expired' },
                { value: 'rejected', label: 'Rejected' }
              ]}
              disabled={!canEdit}
            />

            <FormField
              label="Issue Date"
              name="issue_date"
              type="date"
              value={formData.issue_date}
              onChange={(e) => handleInputChange('issue_date', e.target.value)}
              disabled={!canEdit}
            />

            <FormField
              label="Expiry Date"
              name="expiration_date"
              type="date"
              value={formData.expiration_date}
              onChange={(e) => handleInputChange('expiration_date', e.target.value)}
              required
              disabled={!canEdit}
            />

            <FormField
              label="Sponsor Company"
              name="sponsor_company"
              type="select"
              value={formData.sponsor_company}
              onChange={(e) => handleInputChange('sponsor_company', e.target.value)}
              options={[
                { value: '', label: 'Select sponsor company' },
                ...sponsorCompanies.map(company => ({ value: company, label: company }))
              ]}
              disabled={!canEdit}
            />

            <FormField
              label="Compliance Status"
              name="compliance_status"
              type="select"
              value={formData.compliance_status}
              onChange={(e) => handleInputChange('compliance_status', e.target.value)}
              options={[
                { value: 'pending_review', label: 'Pending Review' },
                { value: 'compliant', label: 'Compliant' },
                { value: 'non_compliant', label: 'Non-Compliant' }
              ]}
              disabled={!canEdit}
            />

            {canEdit && (user?.role === 'hr' || user?.role === 'admin' || user?.role === 'super_admin') && (
              <tr>
                <td className="form-label">Document Upload:</td>
                <td className="form-input-cell">
                  <div className="flex items-center space-x-2">
                    <input
                      type="file"
                      onChange={handleFileUpload}
                      className="form-input"
                      accept=".pdf,.doc,.docx,.jpg,.png"
                      disabled={!canEdit}
                    />
                    <Upload className="w-4 h-4 text-gray-400" />
                  </div>
                  {formData.document_path && (
                    <div className="mt-1 text-sm text-gray-600">
                      Current file: {formData.document_path}
                    </div>
                  )}
                </td>
              </tr>
            )}

            <FormField
              label="Notes"
              name="notes"
              type="textarea"
              value={formData.notes}
              onChange={(e) => handleInputChange('notes', e.target.value)}
              disabled={!canEdit}
              placeholder="Additional notes or comments"
            />

            <tr>
              <td className="form-label">Alert Status:</td>
              <td className="form-input-cell">
                <div className="flex items-center space-x-2">
                  {formData.alert_sent ? (
                    <CheckCircle className="w-4 h-4 text-green-500" />
                  ) : (
                    <AlertTriangle className="w-4 h-4 text-gray-400" />
                  )}
                  <span className="text-sm text-gray-600">
                    {formData.alert_sent ? 'Alert sent' : 'No alert sent'}
                  </span>
                </div>
              </td>
            </tr>
          </tbody>
        </table>

        {canEdit && (
          <div className="px-3 py-3 border-t border-gray-200 flex justify-end space-x-3">
            <button
              onClick={handleSaveDraft}
              disabled={loading}
              className="btn-secondary"
            >
              {loading ? 'Saving...' : 'Save Draft'}
            </button>
            <button
              onClick={handleSubmit}
              disabled={loading}
              className="btn-primary"
            >
              {loading ? 'Submitting...' : 'Submit Record'}
            </button>
          </div>
        )}
      </div>

      {formData.employee_id && (
        <div className="mt-6">
          <PredictiveInsights 
            userRole="user" 
            moduleData={[formData]} 
            currentModule="immigration" 
          />
        </div>
      )}

      <ContextualAssistant 
        currentModule="immigration" 
        currentPage="form" 
        contextData={formData} 
      />
    </div>
  );
};

export default ImmigrationForm;
