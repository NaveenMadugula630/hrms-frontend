import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Upload, Save } from 'lucide-react';
import { timesheetApi } from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';
import { canEditModule, hasModuleAccess } from '../../utils/rbac';
import TableForm from '../Common/TableForm';
import PredictiveInsights from '../Common/PredictiveInsights';
import ContextualAssistant from '../Common/ContextualAssistant';

const TimesheetForm: React.FC = () => {
  const navigate = useNavigate();
  const { timesheetId } = useParams();
  const { user, loading: authLoading } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [formData, setFormData] = useState({
    employee_id: user?.username || '',
    month: '',
    total_hours: 0,
    billable_hours: 0,
    non_billable_hours: 0,
    overtime_hours: 0,
    file_path: '',
    status: 'draft' as const
  });

  const canEdit = user?.role ? canEditModule(user.role, 'timesheets') : false;
  const canView = canEdit || (user?.role ? hasModuleAccess(user.role, 'timesheets') : false);

  useEffect(() => {
    if (authLoading) {
      return;
    }

    if (!canView) {
      navigate('/dashboard');
      return;
    }

    if (timesheetId) {
      const fetchTimesheet = async () => {
        try {
          setLoading(true);
          const timesheet = await timesheetApi.getById(parseInt(timesheetId));
          setFormData({
            employee_id: timesheet.employee_id,
            month: timesheet.month,
            total_hours: timesheet.total_hours,
            billable_hours: timesheet.billable_hours,
            non_billable_hours: timesheet.non_billable_hours,
            overtime_hours: timesheet.overtime_hours,
            file_path: timesheet.file_path || '',
            status: timesheet.status
          });
        } catch (error) {
          console.error('Failed to fetch timesheet:', error);
          setError('Failed to load timesheet data');
        } finally {
          setLoading(false);
        }
      };

      fetchTimesheet();
    }
  }, [timesheetId, canView, navigate, authLoading]);

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => {
      const newData = {
        ...prev,
        [field]: value
      };

      if (['billable_hours', 'non_billable_hours', 'overtime_hours'].includes(field)) {
        const billable = field === 'billable_hours' ? parseFloat(value) || 0 : prev.billable_hours;
        const nonBillable = field === 'non_billable_hours' ? parseFloat(value) || 0 : prev.non_billable_hours;
        const overtime = field === 'overtime_hours' ? parseFloat(value) || 0 : prev.overtime_hours;
        
        newData.total_hours = billable + nonBillable + overtime;
      }

      return newData;
    });
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setFormData(prev => ({
        ...prev,
        file_path: file.name
      }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!canEdit) {
      setError('You do not have permission to edit timesheets');
      return;
    }

    if (!formData.employee_id) {
      setError('Employee ID is required');
      return;
    }

    if (!formData.month || formData.month.trim() === '') {
      setError('Please select a valid month');
      return;
    }

    if (formData.total_hours <= 0) {
      setError('Total hours must be greater than 0');
      return;
    }

    try {
      setLoading(true);
      setError('');
      
      const saveData = {
        ...formData,
        status: formData.status || 'draft'
      };
      
      if (timesheetId) {
        const result = await timesheetApi.update(parseInt(timesheetId), saveData);
        console.log('Timesheet update result:', result);
        setSuccess('Timesheet updated successfully');
      } else {
        const result = await timesheetApi.create(saveData);
        console.log('Timesheet create result:', result);
        setSuccess('Timesheet created successfully');
      }
      
      setTimeout(() => {
        navigate('/timesheets');
      }, 2000);
    } catch (error) {
      console.error('Failed to save timesheet:', error);
      setError(`Failed to save timesheet: ${error instanceof Error ? error.message : 'Please try again'}`);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitForApproval = async () => {
    if (!canEdit) {
      setError('You do not have permission to submit timesheets');
      return;
    }

    if (!formData.employee_id) {
      setError('Employee ID is required');
      return;
    }

    if (!formData.month || formData.month.trim() === '') {
      setError('Please select a valid month');
      return;
    }

    if (formData.total_hours <= 0) {
      setError('Total hours must be greater than 0');
      return;
    }

    try {
      setLoading(true);
      setError('');
      
      const submitData = { ...formData, status: 'submitted' as const };
      
      if (timesheetId) {
        const result = await timesheetApi.update(parseInt(timesheetId), submitData);
        console.log('Timesheet submit update result:', result);
      } else {
        const result = await timesheetApi.create(submitData);
        console.log('Timesheet submit create result:', result);
      }
      
      setSuccess('Timesheet submitted for approval successfully');
      setTimeout(() => {
        navigate('/timesheets');
      }, 2000);
    } catch (error) {
      console.error('Failed to submit timesheet:', error);
      setError(`Failed to submit timesheet: ${error instanceof Error ? error.message : 'Please try again'}`);
    } finally {
      setLoading(false);
    }
  };

  if (authLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-sm text-gray-600">Loading...</div>
      </div>
    );
  }

  if (loading && timesheetId) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-sm text-gray-600">Loading timesheet...</div>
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
    <div className="space-y-4 timesheet-form">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <button
            onClick={() => navigate('/timesheets')}
            className="btn-secondary"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to List
          </button>
          <h1 className="text-xl font-bold text-gray-900">
            {timesheetId ? 'Edit Timesheet' : 'New Timesheet'}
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
          <h3 className="text-base font-medium text-gray-900">Timesheet Information</h3>
        </div>
        
        <TableForm onSubmit={handleSubmit}>
          <tr>
            <td>
              <label htmlFor="employee_id">
                Employee ID:
                <span className="text-red-500 ml-1">*</span>
              </label>
            </td>
            <td>
              <input
                type="text"
                id="employee_id"
                name="employee_id"
                className="form-input"
                value={formData.employee_id}
                onChange={(e) => handleInputChange('employee_id', e.target.value)}
                placeholder="Enter employee ID"
                disabled={!canEdit || !!timesheetId}
                required
              />
            </td>
          </tr>

          <tr>
            <td>
              <label htmlFor="month">
                Month:
                <span className="text-red-500 ml-1">*</span>
              </label>
            </td>
            <td>
              <input
                type="text"
                id="month"
                name="month"
                className="form-input"
                value={formData.month}
                onChange={(e) => handleInputChange('month', e.target.value)}
                placeholder="YYYY-MM (e.g., 2024-08)"
                disabled={!canEdit}
                required
              />
            </td>
          </tr>

          <tr>
            <td>
              <label htmlFor="billable_hours">
                Billable Hours:
                <span className="text-red-500 ml-1">*</span>
              </label>
            </td>
            <td>
              <input
                type="number"
                id="billable_hours"
                name="billable_hours"
                step="0.5"
                min="0"
                className="form-input"
                value={formData.billable_hours}
                onChange={(e) => handleInputChange('billable_hours', parseFloat(e.target.value) || 0)}
                placeholder="Enter billable hours"
                disabled={!canEdit}
                required
              />
            </td>
          </tr>

          <tr>
            <td>
              <label htmlFor="non_billable_hours">Non-Billable Hours:</label>
            </td>
            <td>
              <input
                type="number"
                id="non_billable_hours"
                name="non_billable_hours"
                step="0.5"
                min="0"
                className="form-input"
                value={formData.non_billable_hours}
                onChange={(e) => handleInputChange('non_billable_hours', parseFloat(e.target.value) || 0)}
                placeholder="Enter non-billable hours"
                disabled={!canEdit}
              />
            </td>
          </tr>

          <tr>
            <td>
              <label htmlFor="overtime_hours">Overtime Hours:</label>
            </td>
            <td>
              <input
                type="number"
                id="overtime_hours"
                name="overtime_hours"
                step="0.5"
                min="0"
                className="form-input"
                value={formData.overtime_hours}
                onChange={(e) => handleInputChange('overtime_hours', parseFloat(e.target.value) || 0)}
                placeholder="Enter overtime hours"
                disabled={!canEdit}
              />
            </td>
          </tr>

          <tr>
            <td>
              <label htmlFor="total_hours">Total Hours:</label>
            </td>
            <td>
              <input
                type="number"
                id="total_hours"
                name="total_hours"
                className="form-input bg-gray-50"
                value={formData.total_hours}
                disabled
              />
            </td>
          </tr>

          {canEdit && (user?.role === 'sales' || user?.role === 'admin' || user?.role === 'super_admin' || user?.role === 'employee') && (
            <tr>
              <td>
                <label htmlFor="file_upload">Screenshot/File Upload:</label>
              </td>
              <td>
                <div className="space-y-2">
                  <div className="flex items-center space-x-2">
                    <input
                      type="file"
                      id="file_upload"
                      name="file_upload"
                      accept=".png,.jpg,.jpeg,.pdf,.xlsx,.xls"
                      onChange={handleFileUpload}
                      className="form-input"
                      disabled={!canEdit}
                    />
                    <Upload className="w-4 h-4 text-gray-400" />
                  </div>
                  {formData.file_path && (
                    <div className="text-sm text-gray-600">
                      Current file: {formData.file_path}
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
                value={formData.status}
                disabled
              />
            </td>
          </tr>

          {canEdit && (
            <tr>
              <td></td>
              <td>
                <div className="flex space-x-4">
                  <button
                    type="submit"
                    disabled={loading}
                    className="btn-primary"
                  >
                    <Save className="w-4 h-4 mr-2" />
                    {loading ? 'Saving...' : 'Save Draft'}
                  </button>
                  
                  {formData.status === 'draft' && (
                    <button
                      type="button"
                      onClick={handleSubmitForApproval}
                      disabled={loading}
                      className="btn-secondary"
                    >
                      Submit for Approval
                    </button>
                  )}
                </div>
              </td>
            </tr>
          )}
        </TableForm>
      </div>

      {formData.employee_id && (
        <div className="mt-6">
          <PredictiveInsights 
            userRole="user" 
            moduleData={[formData]} 
            currentModule="timesheets" 
          />
        </div>
      )}

      <ContextualAssistant 
        currentModule="timesheets" 
        currentPage="form" 
        contextData={formData} 
      />
    </div>
  );
};

export default TimesheetForm;
