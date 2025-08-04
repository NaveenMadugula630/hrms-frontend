import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Save, Calculator, DollarSign, AlertTriangle, CheckCircle } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

interface FinancialRecord {
  id?: number;
  employee_id: string;
  employee_name: string;
  contract_id: number;
  pay_rate: number;
  bill_rate: number;
  employment_type: 'W2' | '1099' | 'Corp-to-Corp';
  base_overhead: number;
  additional_overhead: number;
  total_overhead: number;
  margin: number;
  margin_percentage: number;
  total_billable_hours: number;
  incentive_percentage: number;
  total_incentive: number;
  status: 'active' | 'under_margin' | 'approved' | 'flagged';
  notes: string;
  created_at?: string;
  updated_at?: string;
  last_edited_by?: string;
}

const FinancialsForm: React.FC = () => {
  const navigate = useNavigate();
  const { financialId } = useParams();
  const { canEditModule, canEditField } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const isEditing = !!financialId && financialId !== 'new';
  const isViewing = window.location.pathname.includes('/view/');

  const canEdit = canEditModule('financials');
  const canEditOverhead = canEditField('additional_overhead');
  const canEditIncentive = canEditField('incentive_percentage');

  const [formData, setFormData] = useState<FinancialRecord>({
    employee_id: '',
    employee_name: '',
    contract_id: 0,
    pay_rate: 0,
    bill_rate: 0,
    employment_type: 'W2',
    base_overhead: 0,
    additional_overhead: 0,
    total_overhead: 0,
    margin: 0,
    margin_percentage: 0,
    total_billable_hours: 0,
    incentive_percentage: 10, // Default 10%
    total_incentive: 0,
    status: 'active',
    notes: ''
  });

  useEffect(() => {
    const calculateFields = () => {
      let baseOverhead = 0;
      
      if (formData.employment_type === 'W2' && formData.pay_rate > 0) {
        baseOverhead = formData.pay_rate * 0.15;
      }

      const totalOverhead = baseOverhead + (formData.additional_overhead || 0);
      const margin = formData.bill_rate - (formData.pay_rate + totalOverhead);
      const marginPercentage = formData.bill_rate > 0 ? (margin / formData.bill_rate) * 100 : 0;
      const totalIncentive = (formData.total_billable_hours || 0) * margin * ((formData.incentive_percentage || 0) / 100);

      let status: 'active' | 'under_margin' | 'approved' | 'flagged' = 'active';
      if (marginPercentage < 20) {
        status = 'under_margin';
      } else if (marginPercentage >= 25) {
        status = 'approved'; // Auto-approvable
      }

      setFormData(prev => ({
        ...prev,
        base_overhead: baseOverhead,
        total_overhead: totalOverhead,
        margin: margin,
        margin_percentage: marginPercentage,
        total_incentive: totalIncentive,
        status: status
      }));
    };

    calculateFields();
  }, [
    formData.employment_type,
    formData.pay_rate,
    formData.bill_rate,
    formData.additional_overhead,
    formData.total_billable_hours,
    formData.incentive_percentage
  ]);

  useEffect(() => {
    if (isEditing) {
      fetchFinancialRecord();
    }
  }, [financialId, isEditing]);

  const fetchFinancialRecord = async () => {
    try {
      setLoading(true);
      
      const mockRecord: FinancialRecord = {
        id: parseInt(financialId!),
        employee_id: 'EMP001',
        employee_name: 'John Doe',
        contract_id: 1001,
        pay_rate: 80,
        bill_rate: 120,
        employment_type: 'W2',
        base_overhead: 12,
        additional_overhead: 5,
        total_overhead: 17,
        margin: 23,
        margin_percentage: 19.17,
        total_billable_hours: 160,
        incentive_percentage: 10,
        total_incentive: 368,
        status: 'under_margin',
        notes: 'Sample financial record for testing',
        created_at: '2024-01-15T10:00:00Z',
        updated_at: '2024-01-20T14:30:00Z',
        last_edited_by: 'accounts@tekgence.com'
      };

      setFormData(mockRecord);
    } catch (error) {
      console.error('Failed to fetch financial record:', error);
      setError('Failed to load financial record');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (field: keyof FinancialRecord, value: any) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!canEdit && !isViewing) {
      setError('You do not have permission to edit financial records');
      return;
    }

    try {
      setLoading(true);
      setError('');
      setSuccess('');

      console.log('Submitting financial record:', formData);
      
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setSuccess(isEditing ? 'Financial record updated successfully!' : 'Financial record created successfully!');
      
      setTimeout(() => {
        navigate('/financials');
      }, 2000);
      
    } catch (error) {
      console.error('Failed to save financial record:', error);
      setError('Failed to save financial record');
    } finally {
      setLoading(false);
    }
  };

  const getMarginStatus = () => {
    if (formData.margin_percentage < 20) {
      return {
        icon: <AlertTriangle className="w-5 h-5 text-red-500" />,
        text: 'Under Margin - Requires CEO Approval',
        color: 'text-red-600 bg-red-50'
      };
    } else if (formData.margin_percentage >= 25) {
      return {
        icon: <CheckCircle className="w-5 h-5 text-green-500" />,
        text: 'Auto-Approvable Margin',
        color: 'text-green-600 bg-green-50'
      };
    } else {
      return {
        icon: <DollarSign className="w-5 h-5 text-yellow-500" />,
        text: 'Standard Margin',
        color: 'text-yellow-600 bg-yellow-50'
      };
    }
  };

  if (loading && isEditing) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-lg text-gray-600">Loading financial record...</div>
      </div>
    );
  }

  const marginStatus = getMarginStatus();

  return (
    <div className="space-y-4 financials-form">
      <div className="flex items-center space-x-4">
        <button
          onClick={() => navigate('/financials')}
          className="flex items-center text-gray-600 hover:text-gray-900"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Financials List
        </button>
        <h1 className="text-2xl font-bold text-gray-900">
          {isViewing ? 'View' : isEditing ? 'Edit' : 'New'} Financial Record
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

      {/* Margin Status Alert */}
      {formData.bill_rate > 0 && formData.pay_rate > 0 && (
        <div className={`p-4 rounded-xl border ${marginStatus.color}`}>
          <div className="flex items-center">
            {marginStatus.icon}
            <span className="ml-2 font-medium">{marginStatus.text}</span>
            <span className="ml-4 text-sm">
              Current Margin: ${formData.margin.toFixed(2)} ({formData.margin_percentage.toFixed(1)}%)
            </span>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Basic Information */}
        <div className="table-form">
          <div className="px-4 py-3 border-b border-gray-200">
            <h3 className="text-lg font-medium text-gray-900">Employee & Contract Information</h3>
          </div>

          <table>
            <tbody>
              <tr>
                <td className="form-label">Employee ID: *</td>
                <td className="form-input-cell">
                  <input
                    type="text"
                    className="form-input"
                    value={formData.employee_id}
                    onChange={(e) => handleInputChange('employee_id', e.target.value)}
                    placeholder="Enter employee ID"
                    required
                    disabled={!canEdit || isViewing}
                  />
                </td>
              </tr>
              <tr>
                <td className="form-label">Employee Name: *</td>
                <td className="form-input-cell">
                  <input
                    type="text"
                    className="form-input"
                    value={formData.employee_name}
                    onChange={(e) => handleInputChange('employee_name', e.target.value)}
                    placeholder="Enter employee name"
                    required
                    disabled={!canEdit || isViewing}
                  />
                </td>
              </tr>
              <tr>
                <td className="form-label">Contract ID:</td>
                <td className="form-input-cell">
                  <input
                    type="number"
                    className="form-input"
                    value={formData.contract_id || ''}
                    onChange={(e) => handleInputChange('contract_id', parseInt(e.target.value) || 0)}
                    placeholder="Enter contract ID"
                    disabled={!canEdit || isViewing}
                  />
                </td>
              </tr>
              <tr>
                <td className="form-label">Employment Type: *</td>
                <td className="form-input-cell">
                  <select
                    className="form-select"
                    value={formData.employment_type}
                    onChange={(e) => handleInputChange('employment_type', e.target.value as 'W2' | '1099' | 'Corp-to-Corp')}
                    required
                    disabled={!canEdit || isViewing}
                  >
                    <option value="W2">W2 (15% auto overhead)</option>
                    <option value="1099">1099</option>
                    <option value="Corp-to-Corp">Corp-to-Corp</option>
                  </select>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Rate Information */}
        <div className="table-form">
          <div className="px-4 py-3 border-b border-gray-200">
            <h3 className="text-lg font-medium text-gray-900">Rate Information</h3>
            <p className="text-sm text-gray-600 mt-1">Pay Rate and Bill Rate are read-only for all roles</p>
          </div>

          <table>
            <tbody>
              <tr>
                <td className="form-label">Pay Rate ($/hour): *</td>
                <td className="form-input-cell">
                  <input
                    type="number"
                    step="0.01"
                    className="form-input bg-gray-50"
                    value={formData.pay_rate || ''}
                    onChange={(e) => handleInputChange('pay_rate', parseFloat(e.target.value) || 0)}
                    placeholder="Enter pay rate"
                    required
                    disabled={true} // Always read-only as per requirements
                  />
                  <div className="text-xs text-gray-500 mt-1">🔒 Read-only for all roles</div>
                </td>
              </tr>
              <tr>
                <td className="form-label">Bill Rate ($/hour): *</td>
                <td className="form-input-cell">
                  <input
                    type="number"
                    step="0.01"
                    className="form-input bg-gray-50"
                    value={formData.bill_rate || ''}
                    onChange={(e) => handleInputChange('bill_rate', parseFloat(e.target.value) || 0)}
                    placeholder="Enter bill rate"
                    required
                    disabled={true} // Always read-only as per requirements
                  />
                  <div className="text-xs text-gray-500 mt-1">🔒 Read-only for all roles</div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Overhead Information */}
        <div className="table-form">
          <div className="px-4 py-3 border-b border-gray-200">
            <h3 className="text-lg font-medium text-gray-900">Overhead Calculation</h3>
            <p className="text-sm text-gray-600 mt-1">
              Base overhead is auto-calculated for W2 employees (15%). Additional overhead editable by SPOC and CEO only.
            </p>
          </div>

          <table>
            <tbody>
              <tr>
                <td className="form-label">Base Overhead ($):</td>
                <td className="form-input-cell">
                  <input
                    type="number"
                    step="0.01"
                    className="form-input bg-gray-50"
                    value={formData.base_overhead.toFixed(2)}
                    disabled={true}
                    readOnly
                  />
                  <div className="text-xs text-gray-500 mt-1">
                    {formData.employment_type === 'W2' ? 'Auto-calculated: 15% of pay rate' : 'No base overhead for this employment type'}
                  </div>
                </td>
              </tr>
              <tr>
                <td className="form-label">Additional Overhead ($):</td>
                <td className="form-input-cell">
                  <input
                    type="number"
                    step="0.01"
                    className="form-input"
                    value={formData.additional_overhead || ''}
                    onChange={(e) => handleInputChange('additional_overhead', parseFloat(e.target.value) || 0)}
                    placeholder="Enter additional overhead"
                    disabled={!canEditOverhead || isViewing}
                  />
                  <div className="text-xs text-gray-500 mt-1">
                    {canEditOverhead ? 'Editable by SPOC and CEO' : '❌ Not editable by your role'}
                  </div>
                </td>
              </tr>
              <tr>
                <td className="form-label">Total Overhead ($):</td>
                <td className="form-input-cell">
                  <input
                    type="number"
                    step="0.01"
                    className="form-input bg-gray-50"
                    value={formData.total_overhead.toFixed(2)}
                    disabled={true}
                    readOnly
                  />
                  <div className="text-xs text-gray-500 mt-1">Auto-calculated: Base + Additional</div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Margin Calculation */}
        <div className="table-form">
          <div className="px-4 py-3 border-b border-gray-200">
            <h3 className="text-lg font-medium text-gray-900">Margin Calculation</h3>
            <p className="text-sm text-gray-600 mt-1">
              Margin = Bill Rate - (Pay Rate + Total Overhead)
            </p>
          </div>

          <table>
            <tbody>
              <tr>
                <td className="form-label">Margin ($):</td>
                <td className="form-input-cell">
                  <div className="flex items-center">
                    <input
                      type="number"
                      step="0.01"
                      className="form-input bg-gray-50"
                      value={formData.margin.toFixed(2)}
                      disabled={true}
                      readOnly
                    />
                    <Calculator className="w-4 h-4 ml-2 text-gray-400" />
                  </div>
                  <div className="text-xs text-gray-500 mt-1">
                    ${formData.bill_rate} - (${formData.pay_rate} + ${formData.total_overhead.toFixed(2)}) = ${formData.margin.toFixed(2)}
                  </div>
                </td>
              </tr>
              <tr>
                <td className="form-label">Margin Percentage (%):</td>
                <td className="form-input-cell">
                  <input
                    type="number"
                    step="0.01"
                    className={`form-input bg-gray-50 ${
                      formData.margin_percentage < 20 ? 'border-red-300' : 
                      formData.margin_percentage >= 25 ? 'border-green-300' : 'border-yellow-300'
                    }`}
                    value={formData.margin_percentage.toFixed(2)}
                    disabled={true}
                    readOnly
                  />
                  <div className="text-xs text-gray-500 mt-1">
                    (${formData.margin.toFixed(2)} ÷ ${formData.bill_rate}) × 100 = {formData.margin_percentage.toFixed(1)}%
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Incentive Calculation */}
        <div className="table-form">
          <div className="px-4 py-3 border-b border-gray-200">
            <h3 className="text-lg font-medium text-gray-900">Incentive Calculation</h3>
            <p className="text-sm text-gray-600 mt-1">
              Incentive = Total Billable Hours × Adjusted Margin × Incentive %
            </p>
          </div>

          <table>
            <tbody>
              <tr>
                <td className="form-label">Total Billable Hours:</td>
                <td className="form-input-cell">
                  <input
                    type="number"
                    className="form-input"
                    value={formData.total_billable_hours || ''}
                    onChange={(e) => handleInputChange('total_billable_hours', parseFloat(e.target.value) || 0)}
                    placeholder="Enter total billable hours"
                    disabled={!canEdit || isViewing}
                  />
                </td>
              </tr>
              <tr>
                <td className="form-label">Incentive Percentage (%):</td>
                <td className="form-input-cell">
                  <input
                    type="number"
                    step="0.1"
                    className="form-input"
                    value={formData.incentive_percentage || ''}
                    onChange={(e) => handleInputChange('incentive_percentage', parseFloat(e.target.value) || 0)}
                    placeholder="Enter incentive percentage"
                    disabled={!canEditIncentive || isViewing}
                  />
                  <div className="text-xs text-gray-500 mt-1">
                    {canEditIncentive ? 'Editable by Accounts and CEO (Default: 10%)' : '❌ Not editable by your role'}
                  </div>
                </td>
              </tr>
              <tr>
                <td className="form-label">Total Incentive ($):</td>
                <td className="form-input-cell">
                  <div className="flex items-center">
                    <input
                      type="number"
                      step="0.01"
                      className="form-input bg-gray-50"
                      value={formData.total_incentive.toFixed(2)}
                      disabled={true}
                      readOnly
                    />
                    <Calculator className="w-4 h-4 ml-2 text-gray-400" />
                  </div>
                  <div className="text-xs text-gray-500 mt-1">
                    {formData.total_billable_hours}h × ${formData.margin.toFixed(2)} × {formData.incentive_percentage}% = ${formData.total_incentive.toFixed(2)}
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Status and Notes */}
        <div className="table-form">
          <div className="px-4 py-3 border-b border-gray-200">
            <h3 className="text-lg font-medium text-gray-900">Status & Notes</h3>
          </div>

          <table>
            <tbody>
              <tr>
                <td className="form-label">Status:</td>
                <td className="form-input-cell">
                  <input
                    type="text"
                    className="form-input bg-gray-50"
                    value={formData.status.replace('_', ' ')}
                    disabled={true}
                    readOnly
                  />
                  <div className="text-xs text-gray-500 mt-1">Auto-determined based on margin percentage</div>
                </td>
              </tr>
              <tr>
                <td className="form-label">Notes:</td>
                <td className="form-input-cell">
                  <textarea
                    className="form-input"
                    value={formData.notes}
                    onChange={(e) => handleInputChange('notes', e.target.value)}
                    placeholder="Additional notes about this financial record"
                    rows={3}
                    disabled={!canEdit || isViewing}
                  />
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        {canEdit && !isViewing && (
          <div className="flex justify-end space-x-4">
            <button
              type="button"
              onClick={() => navigate('/financials')}
              className="btn-secondary"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="btn-primary flex items-center"
            >
              <Save className="w-4 h-4 mr-2" />
              {loading ? 'Saving...' : isEditing ? 'Update Financial Record' : 'Create Financial Record'}
            </button>
          </div>
        )}
      </form>
    </div>
  );
};

export default FinancialsForm;
