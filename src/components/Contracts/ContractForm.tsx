import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Upload, Save, Send } from 'lucide-react';
import { contractApi } from '../../services/api';
import { workflowService } from '../../services/workflowService';
import { useAuth } from '../../contexts/AuthContext';
import { canEditModule, hasModuleAccess } from '../../utils/rbac';
import { dropdownConfigService } from '../../services/dropdownConfigService';
import TableForm from '../Common/TableForm';
import PredictiveInsights from '../Common/PredictiveInsights';
import ContextualAssistant from '../Common/ContextualAssistant';

const ContractForm: React.FC = () => {
  const navigate = useNavigate();
  const { contractId } = useParams();
  const { user, loading: authLoading } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [clientOptions, setClientOptions] = useState<string[]>([]);
  const [formData, setFormData] = useState({
    contract_number: '',
    candidate_name: '',
    candidate_email: '',
    job_title: '',
    client_name: '',
    pay_rate: 0,
    bill_rate: 0,
    margin_percentage: 0,
    start_date: '',
    end_date: '',
    contract_type: 'full_time' as const,
    location: '',
    status: 'draft' as const,
    attachments: [] as string[]
  });

  const canEdit = user?.role ? canEditModule(user.role, 'contracts') : false;
  const canView = canEdit || (user?.role ? hasModuleAccess(user.role, 'contracts') : false);

  useEffect(() => {
    if (authLoading) {
      return;
    }

    if (!canView) {
      navigate('/dashboard');
      return;
    }

    const fetchData = async () => {
      try {
        const clients = await dropdownConfigService.getOptionsWithFallback('client_name');
        setClientOptions(clients);

        if (contractId) {
          const contract = await contractApi.getById(parseInt(contractId));
          setFormData({
            contract_number: contract.contract_number || '',
            candidate_name: contract.candidate_name || '',
            candidate_email: contract.candidate_email || '',
            job_title: contract.job_title || '',
            client_name: contract.client_name || '',
            pay_rate: contract.pay_rate || 0,
            bill_rate: contract.bill_rate || 0,
            margin_percentage: contract.margin_percentage || 0,
            start_date: contract.start_date || '',
            end_date: contract.end_date || '',
            contract_type: contract.contract_type || 'full_time',
            location: contract.location || '',
            status: contract.status || 'draft',
            attachments: contract.attachments || []
          });
        } else {
          const contractNumber = `CON-${Date.now()}`;
          setFormData(prev => ({ ...prev, contract_number: contractNumber }));
        }
      } catch (error) {
        console.error('Failed to fetch contract data:', error);
        setError('Failed to load contract data');
      }
    };

    fetchData();
  }, [contractId, canView, navigate, authLoading]);

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => {
      const updated = { ...prev, [field]: value };
      
      if (field === 'pay_rate' || field === 'bill_rate') {
        const payRate = field === 'pay_rate' ? value : updated.pay_rate;
        const billRate = field === 'bill_rate' ? value : updated.bill_rate;
        updated.margin_percentage = billRate > 0 ? ((billRate - payRate) / billRate * 100) : 0;
      }
      
      return updated;
    });
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const fileName = `contracts/${formData.contract_number}/${file.name}`;
      setFormData(prev => ({
        ...prev,
        attachments: [...prev.attachments, fileName]
      }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canEdit) return;

    setLoading(true);
    try {
      setError('');
      
      if (contractId) {
        await contractApi.update(parseInt(contractId), formData);
        setSuccess('Contract updated successfully');
        
        const employeeId = formData.candidate_name?.replace(/\s+/g, '').toUpperCase() || '';
        workflowService.updateModuleStatus(employeeId, 'contracts', 'in_progress');
      } else {
        await contractApi.create(formData);
        setSuccess('Contract created successfully');
        
        if (formData.candidate_name) {
          const employeeId = formData.candidate_name.replace(/\s+/g, '').toUpperCase();
          workflowService.updateModuleStatus(employeeId, 'contracts', 'in_progress');
        }
      }
      
      setTimeout(() => navigate('/contracts'), 2000);
    } catch (error) {
      console.error('Failed to save contract:', error);
      setError('Failed to save contract. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitForApproval = async () => {
    if (!canEdit) return;

    setLoading(true);
    try {
      setError('');
      
      const submitData = { ...formData, status: 'pending_approval' as const };
      
      if (contractId) {
        await contractApi.update(parseInt(contractId), submitData);
      } else {
        await contractApi.create(submitData);
      }
      
      if (submitData.candidate_name) {
        const employeeId = submitData.candidate_name.replace(/\s+/g, '').toUpperCase();
        workflowService.updateModuleStatus(employeeId, 'contracts', 'pending_approval');
      }
      
      setSuccess('Contract submitted for approval successfully');
      setTimeout(() => navigate('/contracts'), 2000);
    } catch (error) {
      console.error('Failed to submit contract:', error);
      setError('Failed to submit contract. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const isAutoApprovable = formData.margin_percentage >= 25;

  if (authLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-sm text-gray-600">Loading...</div>
      </div>
    );
  }

  if (!canView) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-sm text-red-600">Access denied. You do not have permission to view this page.</div>
      </div>
    );
  }

  return (
    <div className="space-y-4 contract-form">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <button
            onClick={() => navigate('/contracts')}
            className="btn-secondary"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to List
          </button>
          <h1 className="text-lg font-bold text-gray-900">
            {contractId ? 'Edit Contract' : 'New Contract'}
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

      <div className="table-form">
        <div className="px-4 py-3 border-b border-gray-200">
          <h3 className="text-base font-medium text-gray-900">Contract Information</h3>
          {isAutoApprovable && (
            <div className="mt-2 text-sm text-green-600">
              ✓ This contract meets auto-approval criteria (margin ≥ 25%)
            </div>
          )}
        </div>

        <TableForm onSubmit={handleSubmit}>
          <tr>
            <td>
              <label htmlFor="contract_number">
                Contract Number:
                <span className="text-red-500 ml-1">*</span>
              </label>
            </td>
            <td>
              <input
                type="text"
                id="contract_number"
                name="contract_number"
                className="form-input bg-gray-50"
                value={formData.contract_number}
                disabled
                required
              />
            </td>
          </tr>

          <tr>
            <td>
              <label htmlFor="candidate_name">
                Candidate Name:
                <span className="text-red-500 ml-1">*</span>
              </label>
            </td>
            <td>
              <input
                type="text"
                id="candidate_name"
                name="candidate_name"
                className="form-input"
                value={formData.candidate_name}
                onChange={(e) => handleInputChange('candidate_name', e.target.value)}
                placeholder="Enter candidate name"
                disabled={!canEdit}
                required
              />
            </td>
          </tr>

          <tr>
            <td>
              <label htmlFor="candidate_email">
                Candidate Email:
                <span className="text-red-500 ml-1">*</span>
              </label>
            </td>
            <td>
              <input
                type="email"
                id="candidate_email"
                name="candidate_email"
                className="form-input"
                value={formData.candidate_email}
                onChange={(e) => handleInputChange('candidate_email', e.target.value)}
                placeholder="Enter candidate email"
                disabled={!canEdit}
                required
              />
            </td>
          </tr>

          <tr>
            <td>
              <label htmlFor="job_title">
                Job Title:
                <span className="text-red-500 ml-1">*</span>
              </label>
            </td>
            <td>
              <input
                type="text"
                id="job_title"
                name="job_title"
                className="form-input"
                value={formData.job_title}
                onChange={(e) => handleInputChange('job_title', e.target.value)}
                placeholder="Enter job title"
                disabled={!canEdit}
                required
              />
            </td>
          </tr>

          <tr>
            <td>
              <label htmlFor="client_name">
                Client Name:
                <span className="text-red-500 ml-1">*</span>
              </label>
            </td>
            <td>
              <input
                type="text"
                id="client_name"
                name="client_name"
                className="form-input"
                value={formData.client_name}
                onChange={(e) => handleInputChange('client_name', e.target.value)}
                placeholder="Enter client name"
                disabled={!canEdit}
                list="client-options"
                required
              />
              <datalist id="client-options">
                {clientOptions.map((client, index) => (
                  <option key={index} value={client} />
                ))}
              </datalist>
            </td>
          </tr>

          <tr>
            <td>
              <label htmlFor="pay_rate">
                Pay Rate ($/hr):
                <span className="text-red-500 ml-1">*</span>
              </label>
            </td>
            <td>
              <input
                type="number"
                id="pay_rate"
                name="pay_rate"
                step="0.01"
                min="0"
                className="form-input"
                value={formData.pay_rate}
                onChange={(e) => handleInputChange('pay_rate', parseFloat(e.target.value) || 0)}
                placeholder="Enter pay rate"
                disabled={!canEdit}
                required
              />
            </td>
          </tr>

          <tr>
            <td>
              <label htmlFor="bill_rate">
                Bill Rate ($/hr):
                <span className="text-red-500 ml-1">*</span>
              </label>
            </td>
            <td>
              <input
                type="number"
                id="bill_rate"
                name="bill_rate"
                step="0.01"
                min="0"
                className="form-input"
                value={formData.bill_rate}
                onChange={(e) => handleInputChange('bill_rate', parseFloat(e.target.value) || 0)}
                placeholder="Enter bill rate"
                disabled={!canEdit}
                required
              />
            </td>
          </tr>

          <tr>
            <td>
              <label htmlFor="margin_percentage">Margin %:</label>
            </td>
            <td>
              <input
                type="number"
                id="margin_percentage"
                name="margin_percentage"
                className={`form-input bg-gray-50 ${formData.margin_percentage >= 25 ? 'text-green-600' : 'text-red-600'}`}
                value={formData.margin_percentage.toFixed(1)}
                disabled
              />
            </td>
          </tr>

          <tr>
            <td>
              <label htmlFor="contract_type">
                Contract Type:
                <span className="text-red-500 ml-1">*</span>
              </label>
            </td>
            <td>
              <select
                id="contract_type"
                name="contract_type"
                className="form-select"
                value={formData.contract_type}
                onChange={(e) => handleInputChange('contract_type', e.target.value)}
                disabled={!canEdit}
                required
              >
                <option value="full_time">Full Time</option>
                <option value="contract">Contract</option>
                <option value="part_time">Part Time</option>
              </select>
            </td>
          </tr>

          <tr>
            <td>
              <label htmlFor="start_date">
                Start Date:
                <span className="text-red-500 ml-1">*</span>
              </label>
            </td>
            <td>
              <input
                type="date"
                id="start_date"
                name="start_date"
                className="form-input"
                value={formData.start_date}
                onChange={(e) => handleInputChange('start_date', e.target.value)}
                disabled={!canEdit}
                required
              />
            </td>
          </tr>

          <tr>
            <td>
              <label htmlFor="end_date">End Date:</label>
            </td>
            <td>
              <input
                type="date"
                id="end_date"
                name="end_date"
                className="form-input"
                value={formData.end_date}
                onChange={(e) => handleInputChange('end_date', e.target.value)}
                disabled={!canEdit}
              />
            </td>
          </tr>

          <tr>
            <td>
              <label htmlFor="location">Location:</label>
            </td>
            <td>
              <input
                type="text"
                id="location"
                name="location"
                className="form-input"
                value={formData.location}
                onChange={(e) => handleInputChange('location', e.target.value)}
                placeholder="Enter work location"
                disabled={!canEdit}
              />
            </td>
          </tr>

          {canEdit && (user?.role === 'sales' || user?.role === 'admin' || user?.role === 'super_admin') && (
            <tr>
              <td>
                <label htmlFor="contract_file">Contract File Upload:</label>
              </td>
              <td>
                <div className="space-y-2">
                  <div className="flex items-center space-x-2">
                    <input
                      type="file"
                      id="contract_file"
                      name="contract_file"
                      accept=".pdf,.doc,.docx"
                      onChange={handleFileUpload}
                      className="form-input"
                      disabled={!canEdit}
                    />
                    <Upload className="w-4 h-4 text-gray-400" />
                  </div>
                  {formData.attachments.length > 0 && (
                    <div className="text-sm text-gray-600">
                      Files: {formData.attachments.join(', ')}
                    </div>
                  )}
                </div>
              </td>
            </tr>
          )}

          <tr>
            <td>
              <label htmlFor="status">Status:</label>
            </td>
            <td>
              <input
                type="text"
                id="status"
                name="status"
                className="form-input bg-gray-50"
                value={formData.status.replace('_', ' ')}
                disabled
              />
            </td>
          </tr>

          {canEdit && (
            <tr>
              <td colSpan={2} className="text-center pt-6">
                <div className="flex justify-center space-x-4">
                  <button
                    type="submit"
                    className="btn-secondary"
                    disabled={loading}
                  >
                    <Save className="w-4 h-4 mr-2" />
                    {loading ? 'Saving...' : 'Save Draft'}
                  </button>
                  <button
                    type="button"
                    onClick={handleSubmitForApproval}
                    className="btn-primary"
                    disabled={loading}
                  >
                    <Send className="w-4 h-4 mr-2" />
                    {loading ? 'Submitting...' : 'Submit for Approval'}
                  </button>
                </div>
              </td>
            </tr>
          )}
        </TableForm>
      </div>

      {formData.candidate_name && (
        <div className="mt-6">
          <PredictiveInsights 
            userRole="user" 
            moduleData={[formData]} 
            currentModule="contracts" 
          />
        </div>
      )}

      <ContextualAssistant 
        currentModule="contracts" 
        currentPage="form" 
        contextData={formData} 
      />
    </div>
  );
};

export default ContractForm;
