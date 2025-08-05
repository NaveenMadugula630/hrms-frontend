import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle, XCircle, Clock, AlertTriangle, Filter, Shield } from 'lucide-react';
import { contractApi, timesheetApi } from '../../services/api';
import { Contract, Timesheet } from '../../types';
import { useAuth } from '../../contexts/AuthContext';
import ActionButton from '../Common/ActionButton';
import PageHeader from '../Common/PageHeader';
import Card from '../Common/Card';

interface PendingApproval {
  id: number;
  type: 'contract' | 'timesheet' | 'incentive';
  title: string;
  employee: string;
  amount?: number;
  margin?: number;
  status: string;
  submittedDate: string;
  priority: 'high' | 'medium' | 'low';
  data: Contract | Timesheet | any;
}

const CEOApprovalsList: React.FC = () => {
  const navigate = useNavigate();
  const [pendingApprovals, setPendingApprovals] = useState<PendingApproval[]>([]);
  const [loading, setLoading] = useState(true);
  const [typeFilter, setTypeFilter] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');
  const { user } = useAuth();

  const canAccess = user?.role === 'ceo' || user?.role === 'admin';

  useEffect(() => {
    if (!canAccess) return;

    const fetchPendingApprovals = async () => {
      try {
        setLoading(true);
        
        const [contracts, timesheets] = await Promise.all([
          contractApi.getAll({ status: 'pending_approval' }),
          timesheetApi.getAll({ status: 'submitted' })
        ]);

        const approvals: PendingApproval[] = [];

        contracts.forEach((contract: Contract) => {
          const margin = contract.bill_rate > 0 ? 
            ((contract.bill_rate - contract.pay_rate) / contract.bill_rate * 100) : 0;
          
          approvals.push({
            id: contract.id,
            type: 'contract',
            title: `${contract.candidate_name} - ${contract.job_title}`,
            employee: contract.candidate_name,
            amount: contract.bill_rate,
            margin: margin,
            status: contract.status,
            submittedDate: contract.created_at || new Date().toISOString(),
            priority: margin < 20 ? 'high' : margin < 25 ? 'medium' : 'low',
            data: contract
          });
        });

        timesheets.forEach((timesheet: Timesheet) => {
          approvals.push({
            id: timesheet.id,
            type: 'timesheet',
            title: `${timesheet.employee_id} - ${timesheet.month}`,
            employee: timesheet.employee_id,
            amount: timesheet.total_hours,
            status: timesheet.status,
            submittedDate: timesheet.created_at || new Date().toISOString(),
            priority: timesheet.total_hours > 200 ? 'high' : 'medium',
            data: timesheet
          });
        });

        let filteredApprovals = approvals;
        if (typeFilter) {
          filteredApprovals = filteredApprovals.filter(approval => approval.type === typeFilter);
        }
        if (priorityFilter) {
          filteredApprovals = filteredApprovals.filter(approval => approval.priority === priorityFilter);
        }

        filteredApprovals.sort((a, b) => {
          const priorityOrder = { high: 3, medium: 2, low: 1 };
          return priorityOrder[b.priority] - priorityOrder[a.priority];
        });

        setPendingApprovals(filteredApprovals);
      } catch (error) {
        console.error('Failed to fetch pending approvals:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchPendingApprovals();
  }, [typeFilter, priorityFilter, canAccess]);

  const getPriorityIcon = (priority: string) => {
    switch (priority) {
      case 'high':
        return <AlertTriangle className="w-4 h-4 text-red-500" />;
      case 'medium':
        return <Clock className="w-4 h-4 text-yellow-500" />;
      case 'low':
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      default:
        return <Clock className="w-4 h-4 text-gray-500" />;
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high':
        return 'status-rejected';
      case 'medium':
        return 'status-pending';
      case 'low':
        return 'status-approved';
      default:
        return 'status-pending';
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'contract':
        return '📄';
      case 'timesheet':
        return '⏰';
      case 'incentive':
        return '💰';
      default:
        return '📋';
    }
  };

  const handleApprove = async (approval: PendingApproval) => {
    try {
      if (approval.type === 'contract') {
        await contractApi.approve(approval.id);
      } else if (approval.type === 'timesheet') {
        await timesheetApi.approve(approval.id);
      }
      
      setPendingApprovals(prev => prev.filter(item => item.id !== approval.id || item.type !== approval.type));
    } catch (error) {
      console.error('Failed to approve:', error);
    }
  };

  const handleReject = async (approval: PendingApproval) => {
    const reason = prompt('Please provide a reason for rejection:');
    if (!reason) return;

    try {
      if (approval.type === 'contract') {
        await contractApi.reject(approval.id, reason);
      } else if (approval.type === 'timesheet') {
        await timesheetApi.pushback(approval.id, reason);
      }
      
      setPendingApprovals(prev => prev.filter(item => item.id !== approval.id || item.type !== approval.type));
    } catch (error) {
      console.error('Failed to reject:', error);
    }
  };

  const handleViewDetails = (approval: PendingApproval) => {
    if (approval.type === 'contract') {
      navigate(`/contracts/view/${approval.id}`);
    } else if (approval.type === 'timesheet') {
      navigate(`/timesheets/view/${approval.id}`);
    }
  };

  if (!canAccess) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-lg text-red-600">You do not have permission to access CEO approvals</div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-lg text-gray-600">Loading pending approvals...</div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <PageHeader
        title="CEO Approvals"
        subtitle={`${pendingApprovals.length} pending approval${pendingApprovals.length !== 1 ? 's' : ''} requiring your attention`}
        icon={Shield}
        breadcrumbs={[
          { label: "Dashboard", href: "/dashboard" },
          { label: "CEO Approvals", href: "/ceo-approvals" }
        ]}
      />

      <Card
        title="Filters"
        icon={Filter}
        variant="default"
        size="md"
      >
        
        {/* Desktop filter layout */}
        <div className="hidden lg:block">
          <div className="bg-gradient-to-br from-white via-gray-50 to-white p-4 rounded-xl shadow-lg border border-gray-100 table-form">
            <table>
              <tbody>
                <tr>
                  <td className="w-full sm:w-1/4">Type Filter:</td>
                  <td>
                    <select
                      className="form-select w-full"
                      value={typeFilter}
                      onChange={(e) => setTypeFilter(e.target.value)}
                    >
                      <option value="">All Types</option>
                      <option value="contract">Contracts</option>
                      <option value="timesheet">Timesheets</option>
                      <option value="incentive">Incentives</option>
                    </select>
                  </td>
                </tr>
                <tr>
                  <td>Priority Filter:</td>
                  <td>
                    <select
                      className="form-select w-full"
                      value={priorityFilter}
                      onChange={(e) => setPriorityFilter(e.target.value)}
                    >
                      <option value="">All Priorities</option>
                      <option value="high">High Priority</option>
                      <option value="medium">Medium Priority</option>
                      <option value="low">Low Priority</option>
                    </select>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Mobile filter layout */}
        <div className="lg:hidden space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Type Filter</label>
            <select
              className="form-select w-full"
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
            >
              <option value="">All Types</option>
              <option value="contract">Contracts</option>
              <option value="timesheet">Timesheets</option>
              <option value="incentive">Incentives</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Priority Filter</label>
            <select
              className="form-select w-full"
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
            >
              <option value="">All Priorities</option>
              <option value="high">High Priority</option>
              <option value="medium">Medium Priority</option>
              <option value="low">Low Priority</option>
            </select>
          </div>
        </div>
      </Card>

      <Card
        title="Pending Approvals"
        subtitle={`${pendingApprovals.length} item${pendingApprovals.length !== 1 ? 's' : ''} awaiting your decision`}
        icon={Clock}
        variant="default"
        size="md"
      >
        
        {/* Desktop table view */}
        <div className="hidden xl:block responsive-table">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Type
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Title
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Employee
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Amount/Hours
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Margin %
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Priority
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Submitted
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {pendingApprovals.length > 0 ? (
                pendingApprovals.map((approval) => (
                  <tr key={`${approval.type}-${approval.id}`} className="h-16 hover:bg-gray-50 transition-colors duration-150">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-orange-500 to-red-600 flex items-center justify-center text-white font-semibold text-sm">
                          {getTypeIcon(approval.type)}
                        </div>
                        <div className="ml-3">
                          <div className="text-sm font-semibold text-gray-900">
                            {approval.type.charAt(0).toUpperCase() + approval.type.slice(1)}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{approval.title}</td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-gray-500 to-gray-600 flex items-center justify-center text-white font-semibold text-xs">
                          {approval.employee?.split(' ').map(n => n.charAt(0)).join('').toUpperCase() || 'EE'}
                        </div>
                        <div className="ml-3">
                          <div className="text-sm font-semibold text-gray-900">{approval.employee}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {approval.type === 'contract' ? `$${approval.amount}/hr` : `${approval.amount} hrs`}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {approval.margin !== undefined ? (
                        <div className="flex items-center">
                          <div className={`w-2 h-2 rounded-full mr-2 ${approval.margin >= 25 ? 'bg-green-500' : 'bg-red-500'}`}></div>
                          <span className={`text-sm font-semibold ${approval.margin >= 25 ? 'text-green-600' : 'text-red-600'}`}>
                            {approval.margin.toFixed(1)}%
                          </span>
                        </div>
                      ) : (
                        <span className="text-sm font-medium text-gray-500">-</span>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className={`w-2 h-2 rounded-full mr-2 ${
                          approval.priority === 'high' ? 'bg-red-500' :
                          approval.priority === 'medium' ? 'bg-yellow-500' :
                          'bg-green-500'
                        }`}></div>
                        {getPriorityIcon(approval.priority)}
                        <span className={`status-badge ${getPriorityColor(approval.priority)} ml-2`}>
                          {approval.priority}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {new Date(approval.submittedDate).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex space-x-2">
                        <button
                          onClick={() => handleApprove(approval)}
                          className="text-green-600 hover:text-green-900 text-sm font-medium"
                        >
                          <CheckCircle className="w-4 h-4 mr-1 inline" />
                          Approve
                        </button>
                        <button
                          onClick={() => handleReject(approval)}
                          className="text-red-600 hover:text-red-900 text-sm font-medium"
                        >
                          <XCircle className="w-4 h-4 mr-1 inline" />
                          Reject
                        </button>
                        <ActionButton
                          action="view"
                          onClick={() => handleViewDetails(approval)}
                          size="sm"
                        />
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={8} className="px-4 py-8 text-center text-gray-500">
                    No pending approvals found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Mobile and tablet card view */}
        <div className="xl:hidden">
          {pendingApprovals.length > 0 ? (
            <div className="divide-y divide-gray-200">
              {pendingApprovals.map((approval) => (
                <div key={`${approval.type}-${approval.id}`} className="p-4 space-y-3">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center mb-1">
                        <span className="mr-2">{getTypeIcon(approval.type)}</span>
                        <h4 className="text-sm font-medium text-gray-900">
                          {approval.type.charAt(0).toUpperCase() + approval.type.slice(1)}
                        </h4>
                      </div>
                      <p className="text-sm text-gray-900 font-medium">{approval.title}</p>
                      <p className="text-sm text-gray-600">{approval.employee}</p>
                    </div>
                    <div className="flex items-center ml-2">
                      {getPriorityIcon(approval.priority)}
                      <span className={`status-badge ${getPriorityColor(approval.priority)} ml-1`}>
                        {approval.priority}
                      </span>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div>
                      <span className="text-gray-600">Amount/Hours:</span>
                      <div className="font-medium">
                        {approval.type === 'contract' ? `$${approval.amount}/hr` : `${approval.amount} hrs`}
                      </div>
                    </div>
                    <div>
                      <span className="text-gray-600">Margin:</span>
                      <div className="font-medium">
                        {approval.margin !== undefined ? (
                          <span className={approval.margin >= 25 ? 'text-green-600' : 'text-red-600'}>
                            {approval.margin.toFixed(1)}%
                          </span>
                        ) : (
                          '-'
                        )}
                      </div>
                    </div>
                    <div className="col-span-2">
                      <span className="text-gray-600">Submitted:</span>
                      <div className="font-medium">{new Date(approval.submittedDate).toLocaleDateString()}</div>
                    </div>
                  </div>

                  <div className="flex flex-col space-y-2 pt-2">
                    <div className="flex space-x-2">
                      <button
                        onClick={() => handleApprove(approval)}
                        className="flex-1 px-3 py-2 text-sm bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors flex items-center justify-center"
                      >
                        <CheckCircle className="w-4 h-4 mr-1" />
                        Approve
                      </button>
                      <button
                        onClick={() => handleReject(approval)}
                        className="flex-1 px-3 py-2 text-sm bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors flex items-center justify-center"
                      >
                        <XCircle className="w-4 h-4 mr-1" />
                        Reject
                      </button>
                    </div>
                    <ActionButton
                      action="view"
                      label="View Details"
                      onClick={() => handleViewDetails(approval)}
                      size="sm"
                      fullWidth={true}
                    />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-8 text-center text-gray-500">
              No pending approvals found
            </div>
          )}
        </div>
      </Card>
    </div>
  );
};

export default CEOApprovalsList;
