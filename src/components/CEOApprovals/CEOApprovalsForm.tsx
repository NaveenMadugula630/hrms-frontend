import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle, XCircle, AlertTriangle } from 'lucide-react';
import { contractApi, timesheetApi } from '../../services/api';
import { workflowService } from '../../services/workflowService';
import { Contract, Timesheet } from '../../types';
import { useAuth } from '../../contexts/AuthContext';
import { dropdownConfigService } from '../../services/dropdownConfigService';
import FormField from '../Common/FormField';

const CEOApprovalsForm: React.FC = () => {
  const navigate = useNavigate();
  const { approvalId } = useParams();
  const [searchParams] = useSearchParams();
  const approvalType = searchParams.get('type') as 'contract' | 'timesheet' | null;
  const { user } = useAuth();
  
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const [approvalData, setApprovalData] = useState<Contract | Timesheet | null>(null);
  const [comments, setComments] = useState('');
  const [decision, setDecision] = useState<'approve' | 'reject' | ''>('');

  const canAccess = user?.role === 'ceo' || user?.role === 'admin';

  useEffect(() => {
    if (!canAccess || !approvalId || !approvalType) return;

    const fetchApprovalData = async () => {
      try {
        setLoading(true);
        let data;
        
        if (approvalType === 'contract') {
          data = await contractApi.getById(parseInt(approvalId));
        } else if (approvalType === 'timesheet') {
          data = await timesheetApi.getById(parseInt(approvalId));
        }
        
        setApprovalData(data);
      } catch (error) {
        console.error('Failed to fetch approval data:', error);
        setError('Failed to load approval data');
      } finally {
        setLoading(false);
      }
    };

    fetchApprovalData();
  }, [approvalId, approvalType, canAccess]);

  const handleApprove = async () => {
    if (!approvalId || !approvalType) return;

    try {
      setLoading(true);
      setError('');
      
      if (approvalType === 'contract') {
        await contractApi.approve(parseInt(approvalId));
        
        if (approvalData && 'candidate_name' in approvalData) {
          const employeeId = approvalData.candidate_name?.replace(/\s+/g, '').toUpperCase() || '';
          workflowService.updateModuleStatus(employeeId, 'ceo', 'completed');
        }
      } else if (approvalType === 'timesheet') {
        await timesheetApi.approve(parseInt(approvalId));
        
        if (approvalData && 'employee_id' in approvalData) {
          workflowService.updateModuleStatus(approvalData.employee_id, 'ceo', 'completed');
        }
      }
      
      setSuccess('Approval completed successfully');
      setTimeout(() => navigate('/ceo-approvals'), 2000);
    } catch (error) {
      console.error('Failed to approve:', error);
      setError('Failed to approve item');
    } finally {
      setLoading(false);
    }
  };

  const handleReject = async () => {
    if (!approvalId || !approvalType || !comments.trim()) {
      setError('Please provide comments for rejection');
      return;
    }

    try {
      setLoading(true);
      setError('');
      
      if (approvalType === 'contract') {
        await contractApi.reject(parseInt(approvalId), comments);
      } else if (approvalType === 'timesheet') {
        await timesheetApi.pushback(parseInt(approvalId), comments);
      }
      
      setSuccess('Rejection completed successfully');
      setTimeout(() => navigate('/ceo-approvals'), 2000);
    } catch (error) {
      console.error('Failed to reject:', error);
      setError('Failed to reject item');
    } finally {
      setLoading(false);
    }
  };

  const renderContractDetails = (contract: Contract) => (
    <>
      <FormField
        label="Contract Number"
        name="contract_number"
        type="text"
        value={contract.contract_number}
        disabled={true}
      />
      <FormField
        label="Candidate Name"
        name="candidate_name"
        type="text"
        value={contract.candidate_name}
        disabled={true}
      />
      <FormField
        label="Job Title"
        name="job_title"
        type="text"
        value={contract.job_title}
        disabled={true}
      />
      <FormField
        label="Client Name"
        name="client_name"
        type="text"
        value={contract.client_name}
        disabled={true}
      />
      <FormField
        label="Pay Rate"
        name="pay_rate"
        type="text"
        value={`$${contract.pay_rate}/hr`}
        disabled={true}
      />
      <FormField
        label="Bill Rate"
        name="bill_rate"
        type="text"
        value={`$${contract.bill_rate}/hr`}
        disabled={true}
      />
      <tr>
        <td className="form-label">Margin %:</td>
        <td className="form-input-cell">
          <div className="flex items-center space-x-2">
            <span className={`font-semibold ${
              contract.bill_rate > 0 && ((contract.bill_rate - contract.pay_rate) / contract.bill_rate * 100) >= 25 
                ? 'text-green-600' 
                : 'text-red-600'
            }`}>
              {contract.bill_rate > 0 
                ? ((contract.bill_rate - contract.pay_rate) / contract.bill_rate * 100).toFixed(1) 
                : 0}%
            </span>
            {contract.bill_rate > 0 && ((contract.bill_rate - contract.pay_rate) / contract.bill_rate * 100) >= 25 && (
              <CheckCircle className="w-4 h-4 text-green-500" />
            )}
            {contract.bill_rate > 0 && ((contract.bill_rate - contract.pay_rate) / contract.bill_rate * 100) < 25 && (
              <AlertTriangle className="w-4 h-4 text-red-500" />
            )}
          </div>
        </td>
      </tr>
      <FormField
        label="Start Date"
        name="start_date"
        type="text"
        value={new Date(contract.start_date).toLocaleDateString()}
        disabled={true}
      />
      <FormField
        label="End Date"
        name="end_date"
        type="text"
        value={contract.end_date ? new Date(contract.end_date).toLocaleDateString() : 'Not specified'}
        disabled={true}
      />
    </>
  );

  const renderTimesheetDetails = (timesheet: Timesheet) => (
    <>
      <FormField
        label="Employee ID"
        name="employee_id"
        type="text"
        value={timesheet.employee_id}
        disabled={true}
      />
      <FormField
        label="Month"
        name="month"
        type="text"
        value={timesheet.month}
        disabled={true}
      />
      <FormField
        label="Total Hours"
        name="total_hours"
        type="text"
        value={`${timesheet.total_hours} hours`}
        disabled={true}
      />
      <FormField
        label="Billable Hours"
        name="billable_hours"
        type="text"
        value={`${timesheet.billable_hours} hours`}
        disabled={true}
      />
      <FormField
        label="Non-Billable Hours"
        name="non_billable_hours"
        type="text"
        value={`${timesheet.non_billable_hours} hours`}
        disabled={true}
      />
      <FormField
        label="Overtime Hours"
        name="overtime_hours"
        type="text"
        value={`${timesheet.overtime_hours} hours`}
        disabled={true}
      />
      {timesheet.file_path && (
        <tr>
          <td className="form-label">Attached File:</td>
          <td className="form-input-cell">
            <span className="text-blue-600">{timesheet.file_path}</span>
          </td>
        </tr>
      )}
    </>
  );

  if (!canAccess) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-lg text-red-600">You do not have permission to access CEO approvals</div>
      </div>
    );
  }

  if (loading && !approvalData) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-lg text-gray-600">Loading approval details...</div>
      </div>
    );
  }

  if (!approvalData) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-lg text-red-600">Approval data not found</div>
      </div>
    );
  }

  return (
    <div className="space-y-4 ceo-approvals-form">
      <div className="flex items-center space-x-4">
        <button
          onClick={() => navigate('/ceo-approvals')}
          className="flex items-center text-gray-600 hover:text-gray-900"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Approvals
        </button>
        <h1 className="text-2xl font-bold text-gray-900">
          {approvalType === 'contract' ? 'Contract' : 'Timesheet'} Approval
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

      <div className="table-form">
        <div className="px-4 py-3 border-b border-gray-200">
          <h3 className="text-lg font-medium text-gray-900">
            {approvalType === 'contract' ? 'Contract' : 'Timesheet'} Details
          </h3>
        </div>

        <table>
          <tbody>
            {approvalType === 'contract' && renderContractDetails(approvalData as Contract)}
            {approvalType === 'timesheet' && renderTimesheetDetails(approvalData as Timesheet)}
          </tbody>
        </table>
      </div>

      <div className="table-form">
        <div className="px-4 py-3 border-b border-gray-200">
          <h3 className="text-lg font-medium text-gray-900">CEO Decision</h3>
        </div>

        <table>
          <tbody>
            <tr>
              <td className="form-label">Comments:</td>
              <td className="form-input-cell">
                <textarea
                  className="form-input"
                  value={comments}
                  onChange={(e) => setComments(e.target.value)}
                  placeholder="Add your comments here (required for rejection)"
                  rows={4}
                  required={decision === 'reject'}
                />
              </td>
            </tr>

            <tr>
              <td className="form-label">Decision:</td>
              <td className="form-input-cell">
                <div className="flex space-x-4">
                  <button
                    onClick={() => setDecision('approve')}
                    className={`flex items-center px-4 py-2 rounded ${
                      decision === 'approve' 
                        ? 'bg-green-100 text-green-800 border-green-300' 
                        : 'bg-gray-100 text-gray-700 border-gray-300'
                    } border`}
                  >
                    <CheckCircle className="w-4 h-4 mr-2" />
                    Approve
                  </button>
                  <button
                    onClick={() => setDecision('reject')}
                    className={`flex items-center px-4 py-2 rounded ${
                      decision === 'reject' 
                        ? 'bg-red-100 text-red-800 border-red-300' 
                        : 'bg-gray-100 text-gray-700 border-gray-300'
                    } border`}
                  >
                    <XCircle className="w-4 h-4 mr-2" />
                    Reject
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>

        <div className="px-3 py-3 border-t border-gray-200 flex justify-end space-x-3">
          <button
            onClick={() => navigate('/ceo-approvals')}
            className="btn-secondary"
          >
            Cancel
          </button>
          {decision === 'approve' && (
            <button
              onClick={handleApprove}
              disabled={loading}
              className="btn-primary bg-green-600 hover:bg-green-700"
            >
              {loading ? 'Approving...' : 'Confirm Approval'}
            </button>
          )}
          {decision === 'reject' && (
            <button
              onClick={handleReject}
              disabled={loading || !comments.trim()}
              className="btn-primary bg-red-600 hover:bg-red-700"
            >
              {loading ? 'Rejecting...' : 'Confirm Rejection'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default CEOApprovalsForm;
