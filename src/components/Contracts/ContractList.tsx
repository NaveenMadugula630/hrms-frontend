import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle, XCircle, Clock, FileText, Filter } from 'lucide-react';
import { contractApi } from '../../services/api';
import { Contract } from '../../types';
import { useAuth } from '../../contexts/AuthContext';
import { canEditModule, hasModuleAccess } from '../../utils/rbac';
import PageHeader from '../Common/PageHeader';
import Card from '../Common/Card';
import ActionButton from '../Common/ActionButton';
import LoadingWithTimeout from '../Common/LoadingWithTimeout';
import BulkUploadForm from '../ExcelUpload/BulkUploadForm';

const ContractList: React.FC = () => {
  const navigate = useNavigate();
  const [contracts, setContracts] = useState<Contract[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState('');
  const [clientFilter, setClientFilter] = useState('');
  const { user } = useAuth();

  const canCreate = user?.role ? canEditModule(user.role, 'contracts') : false;
  const canEdit = user?.role ? canEditModule(user.role, 'contracts') : false;
  const canView = canEdit || (user?.role ? hasModuleAccess(user.role, 'contracts') : false);

  const fetchContracts = async () => {
    try {
      setLoading(true);
      setError(null);
      const params: any = {};
      if (statusFilter) params.status = statusFilter;
      if (clientFilter) params.client_name = clientFilter;

      const data = await contractApi.getAll(params);
      setContracts(data || []);
    } catch (error: any) {
      console.error('Failed to fetch contracts:', error);
      setError(error.message || 'Failed to load contracts. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchContracts();
  }, [statusFilter, clientFilter]);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'approved':
      case 'active':
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'rejected':
        return <XCircle className="w-4 h-4 text-red-500" />;
      case 'pending_approval':
        return <Clock className="w-4 h-4 text-blue-500" />;
      default:
        return <Clock className="w-4 h-4 text-gray-500" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'approved':
      case 'active':
        return 'status-approved';
      case 'rejected':
        return 'status-rejected';
      case 'pending_approval':
        return 'status-active';
      default:
        return 'status-pending';
    }
  };


  const getMarginPercentage = (billRate: number, payRate: number): number => {
    if (billRate === 0) return 0;
    return parseFloat(((billRate - payRate) / billRate * 100).toFixed(1));
  };

  const handleApprove = async (contractId: number) => {
    try {
      await contractApi.approve(contractId);
      await fetchContracts();
    } catch (error) {
      console.error('Failed to approve contract:', error);
    }
  };

  const handleReject = async (contractId: number) => {
    const reason = prompt('Please provide a reason for rejection:');
    if (reason) {
      try {
        await contractApi.reject(contractId, reason);
        await fetchContracts();
      } catch (error) {
        console.error('Failed to reject contract:', error);
      }
    }
  };

  const handleBulkUpload = (_count: number) => {
    fetchContracts();
  };

  const contractTemplateColumns = [
    'employee_id',
    'candidate_name',
    'client_name',
    'job_title',
    'pay_rate',
    'bill_rate',
    'start_date',
    'end_date',
    'contract_type',
    'status'
  ];

  return (
    <div className="space-y-4">
      <PageHeader
        title="Contracts"
        subtitle="Manage client contracts, rates, and approvals"
        icon={FileText}
        actions={
          canCreate ? (
            <div className="flex items-center space-x-3">
              <BulkUploadForm
                module="contracts"
                onUploadComplete={handleBulkUpload}
                templateColumns={contractTemplateColumns}
              />
              <ActionButton
                action="add"
                label="New Contract"
                onClick={() => navigate('/contracts/new')}
                size="md"
              />
            </div>
          ) : undefined
        }
        breadcrumbs={[
          { label: "Dashboard", href: "/dashboard" },
          { label: "Contracts", href: "/contracts" }
        ]}
      />

      {/* Filters */}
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
                  <td className="w-full sm:w-1/4">Client Filter:</td>
                  <td>
                    <input
                      type="text"
                      className="form-input w-full"
                      value={clientFilter}
                      onChange={(e) => setClientFilter(e.target.value)}
                      placeholder="Filter by client name"
                    />
                  </td>
                </tr>
                <tr>
                  <td>Status Filter:</td>
                  <td>
                    <select
                      className="form-select w-full"
                      value={statusFilter}
                      onChange={(e) => setStatusFilter(e.target.value)}
                    >
                      <option value="">All Statuses</option>
                      <option value="draft">Draft</option>
                      <option value="pending_approval">Pending Approval</option>
                      <option value="approved">Approved</option>
                      <option value="rejected">Rejected</option>
                      <option value="active">Active</option>
                      <option value="completed">Completed</option>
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
            <label className="block text-sm font-medium text-gray-700 mb-2">Client Filter</label>
            <input
              type="text"
              className="form-input w-full"
              value={clientFilter}
              onChange={(e) => setClientFilter(e.target.value)}
              placeholder="Filter by client name"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Status Filter</label>
            <select
              className="form-select w-full"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="">All Statuses</option>
              <option value="draft">Draft</option>
              <option value="pending_approval">Pending Approval</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
              <option value="active">Active</option>
              <option value="completed">Completed</option>
            </select>
          </div>
        </div>
      </Card>

      {/* Contracts List */}
      <LoadingWithTimeout
        isLoading={loading}
        error={error}
        onRetry={fetchContracts}
      >
        <Card
          title="Contract Records"
          subtitle={`${contracts.length} record${contracts.length !== 1 ? 's' : ''} found`}
          icon={FileText}
          variant="default"
          size="md"
        >
        
        {/* Desktop table view */}
        <div className="hidden xl:block responsive-table overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Contract #
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Candidate
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Client
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Job Title
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Pay Rate
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Bill Rate
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Margin %
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Start Date
                </th>
                {canView && (
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                )}
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {contracts.length > 0 ? (
                contracts.map((contract) => (
                  <tr key={contract.id} className="h-16 hover:bg-gray-50 transition-colors duration-150">
                    <td className="px-4 py-4 whitespace-nowrap text-sm font-semibold text-gray-900">
                      {contract.contract_number}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-500 to-pink-600 flex items-center justify-center text-white font-semibold text-sm">
                          {contract.candidate_name?.split(' ').map(n => n.charAt(0)).join('').toUpperCase() || 'CN'}
                        </div>
                        <div className="ml-3">
                          <div className="text-sm font-semibold text-gray-900">{contract.candidate_name}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{contract.client_name}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{contract.job_title}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">${contract.pay_rate}/hr</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">${contract.bill_rate}/hr</td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className={`w-2 h-2 rounded-full mr-2 ${getMarginPercentage(contract.bill_rate, contract.pay_rate) >= 25 ? 'bg-green-500' : 'bg-red-500'}`}></div>
                        <span className={`text-sm font-semibold ${getMarginPercentage(contract.bill_rate, contract.pay_rate) >= 25 ? 'text-green-600' : 'text-red-600'}`}>
                          {getMarginPercentage(contract.bill_rate, contract.pay_rate)}%
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className={`w-2 h-2 rounded-full mr-2 ${
                          contract.status === 'active' ? 'bg-green-500' :
                          contract.status === 'pending_approval' ? 'bg-yellow-500' :
                          contract.status === 'draft' ? 'bg-gray-500' :
                          'bg-red-500'
                        }`}></div>
                        {getStatusIcon(contract.status)}
                        <span className={`status-badge ${getStatusColor(contract.status)} ml-2`}>
                          {contract.status.replace('_', ' ')}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {new Date(contract.start_date).toLocaleDateString()}
                    </td>
                    {canView && (
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex space-x-2">
                          {canEdit && (
                            <ActionButton
                              action="edit"
                              onClick={() => navigate(`/contracts/edit/${contract.id}`)}
                              size="sm"
                            />
                          )}
                          {user?.role === 'ceo' && contract.status === 'pending_approval' && (
                            <>
                              <ActionButton
                                action="approve"
                                onClick={() => handleApprove(contract.id)}
                                size="sm"
                              />
                              <ActionButton
                                action="reject"
                                onClick={() => handleReject(contract.id)}
                                size="sm"
                              />
                            </>
                          )}
                          <ActionButton
                            action="view"
                            onClick={() => navigate(`/contracts/view/${contract.id}`)}
                            size="sm"
                          />
                        </div>
                      </td>
                    )}
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={canView ? 10 : 9} className="px-4 py-8 text-center text-gray-500">
                    No contracts found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Mobile and tablet card view */}
        <div className="xl:hidden">
          {contracts.length > 0 ? (
            <div className="divide-y divide-gray-200">
              {contracts.map((contract) => (
                <div key={contract.id} className="p-4 space-y-3">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h4 className="text-sm font-medium text-gray-900">
                        {contract.contract_number}
                      </h4>
                      <p className="text-sm text-gray-600 mt-1">{contract.candidate_name}</p>
                      <p className="text-sm text-gray-600">{contract.client_name}</p>
                      <p className="text-xs text-gray-500">{contract.job_title}</p>
                    </div>
                    <div className="flex items-center ml-2">
                      {getStatusIcon(contract.status)}
                      <span className={`status-badge ${getStatusColor(contract.status)} ml-1`}>
                        {contract.status.replace('_', ' ')}
                      </span>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div>
                      <span className="text-gray-600">Pay Rate:</span>
                      <div className="font-medium">${contract.pay_rate}/hr</div>
                    </div>
                    <div>
                      <span className="text-gray-600">Bill Rate:</span>
                      <div className="font-medium">${contract.bill_rate}/hr</div>
                    </div>
                    <div>
                      <span className="text-gray-600">Margin:</span>
                      <div className={`font-medium ${getMarginPercentage(contract.bill_rate, contract.pay_rate) >= 25 ? 'text-green-600' : 'text-red-600'}`}>
                        {getMarginPercentage(contract.bill_rate, contract.pay_rate)}%
                      </div>
                    </div>
                    <div>
                      <span className="text-gray-600">Start Date:</span>
                      <div className="font-medium">{new Date(contract.start_date).toLocaleDateString()}</div>
                    </div>
                  </div>

                  {canView && (
                    <div className="flex flex-col space-y-2 pt-2">
                      {canEdit && (
                        <ActionButton
                          action="edit"
                          label="Edit Contract"
                          onClick={() => navigate(`/contracts/edit/${contract.id}`)}
                          size="sm"
                          fullWidth={true}
                        />
                      )}
                      {user?.role === 'ceo' && contract.status === 'pending_approval' && (
                        <div className="flex space-x-2">
                          <ActionButton
                            action="approve"
                            onClick={() => handleApprove(contract.id)}
                            size="sm"
                            fullWidth={true}
                          />
                          <ActionButton
                            action="reject"
                            onClick={() => handleReject(contract.id)}
                            size="sm"
                            fullWidth={true}
                          />
                        </div>
                      )}
                      <ActionButton
                        action="view"
                        label="View Details"
                        onClick={() => navigate(`/contracts/view/${contract.id}`)}
                        size="sm"
                        fullWidth={true}
                      />
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="p-4 text-center text-gray-500">
              No contracts found
            </div>
          )}
        </div>
        </Card>
      </LoadingWithTimeout>
    </div>
  );
};

export default ContractList;
