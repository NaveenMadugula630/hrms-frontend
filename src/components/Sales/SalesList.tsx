import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Eye, Edit, Users, FileText, TrendingUp, Briefcase, BarChart4, Filter } from 'lucide-react';
import { contractApi, onboardingApi, consultantRecordApi } from '../../services/api';
import { generateEmployeeId } from '../../utils/employeeIdGenerator';
import { workflowService } from '../../services/workflowService';
import { Contract, EmployeeOnboarding } from '../../types';
import { useAuth } from '../../contexts/AuthContext';
import { canEditModule, hasModuleAccess } from '../../utils/rbac';
import PageHeader from '../Common/PageHeader';
import Card from '../Common/Card';
import StatCard from '../Common/StatCard';
import LoadingWithTimeout from '../Common/LoadingWithTimeout';
import BulkUploadForm from '../ExcelUpload/BulkUploadForm';

interface ConsultantRecord {
  id: number;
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
  margin: number;
  margin_in_process: number;
  margin_completed: number;
  created_by: string;
  created_at: string;
  updated_at: string;
}

const SalesList: React.FC = () => {
  const navigate = useNavigate();
  const [contracts, setContracts] = useState<Contract[]>([]);
  const [employees, setEmployees] = useState<EmployeeOnboarding[]>([]);
  const [consultantRecords, setConsultantRecords] = useState<ConsultantRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'candidates' | 'contracts' | 'pipeline' | 'consultant_records'>('candidates');
  const { user } = useAuth();

  const canEdit = user?.role ? canEditModule(user.role, 'contracts') : false;
  const canView = canEdit || (user?.role ? hasModuleAccess(user.role, 'contracts') : false);

  const fetchData = async () => {
    if (user?.role === 'sales' || user?.role === 'admin' || user?.role === 'hr') {
      try {
        setLoading(true);
        setError(null);
        console.log('🚀 Fetching sales data...');
        
        const contractsData = await contractApi.getAll().catch(() => {
          console.log('🔄 Contracts API failed, using fallback');
          return [];
        });
        
        const employeesData = await onboardingApi.getAll().catch(() => {
          console.log('🔄 Onboarding API failed, using fallback');
          return [];
        });
        
        const consultantRecordsData = await consultantRecordApi.getAll().catch(() => {
          console.log('🔄 Consultant API failed, using fallback');
          return [];
        });
        
        console.log('✅ Sales data fetched:', {
          contracts: contractsData?.length || 0,
          employees: employeesData?.length || 0,
          consultantRecords: consultantRecordsData?.length || 0
        });
        
        setContracts(contractsData || []);
        setEmployees(employeesData || []);
        setConsultantRecords(consultantRecordsData || []);
      } catch (error: any) {
        console.error('Failed to fetch sales data:', error);
        setError(error.message || 'Failed to load sales data. Please try again.');
      } finally {
        setLoading(false);
      }
    } else {
      setLoading(false);
    }
  };

  const handleCreateContract = async (candidate: any) => {
    try {
      const employeeId = generateEmployeeId(candidate.client_name || 'DEFAULT');
      
      const employeeData = {
        employee_id: employeeId,
        candidate_name: candidate.candidate_name || candidate.name,
        candidate_email: candidate.candidate_email || candidate.email,
        first_name: candidate.name?.split(' ')[0] || '',
        last_name: candidate.name?.split(' ').slice(1).join(' ') || '',
        email: candidate.candidate_email || candidate.email,
        phone: candidate.phone,
        client_name: candidate.client_name,
        job_title: candidate.job_title || candidate.position,
        position: candidate.job_title || candidate.position,
        employment_type: candidate.employment_type || 'W2',
        pay_rate: candidate.pay_rate || 0,
        bill_rate: candidate.bill_rate || 0,
        start_date: candidate.start_date || new Date().toISOString().split('T')[0],
        work_location: candidate.location || '',
        status: 'active'
      };

      workflowService.triggerCrossModuleCreation(employeeData);
      
      console.log('✅ Employee record created with 360-degree data flow:', employeeId);
      
      await fetchData();
    } catch (error) {
      console.error('❌ Failed to create employee record:', error);
    }
  };

  useEffect(() => {
    fetchData();
  }, [user]);

  const getContractStatusColor = (status: string) => {
    switch (status) {
      case 'active':
      case 'approved':
        return 'status-approved';
      case 'pending_approval':
        return 'status-active';
      case 'draft':
        return 'status-pending';
      case 'rejected':
        return 'status-rejected';
      default:
        return 'status-pending';
    }
  };

  const contractsByStatus = {
    draft: contracts.filter(c => c.status === 'draft').length,
    sent: contracts.filter(c => c.status === 'pending_approval').length,
    signed: contracts.filter(c => c.status === 'approved' || c.status === 'active').length,
    total: contracts.length
  };

  const consultantStats = {
    active: consultantRecords.filter(c => c.active).length,
    inactive: consultantRecords.filter(c => !c.active).length,
    total: consultantRecords.length,
    avgMargin: consultantRecords.length > 0 
      ? (consultantRecords.reduce((sum, c) => sum + (c.margin || 0), 0) / consultantRecords.length).toFixed(2)
      : '0.00'
  };

  const handleBulkUpload = (_count: number) => {
    fetchData();
  };

  const salesTemplateColumns = [
    'employee_id',
    'candidate_name',
    'client_name',
    'job_title',
    'employment_type',
    'work_location',
    'immigration_status',
    'spoc_assigned',
    'status'
  ];

  if (!canView) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-sm text-red-600">Access denied. You do not have permission to view this page.</div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <PageHeader
        title="Sales Dashboard"
        subtitle="Manage candidates, contracts, and consultant records"
        icon={BarChart4}
        actions={
          canEdit && (
            <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-3">
              <BulkUploadForm
                module="sales"
                onUploadComplete={handleBulkUpload}
                templateColumns={salesTemplateColumns}
              />
              <button 
                className="btn-secondary w-full sm:w-auto text-sm"
                onClick={() => navigate('/onboarding/new')}
              >
                <Users className="w-4 h-4 mr-2" />
                Add Candidate
              </button>
              <button 
                className="btn-secondary w-full sm:w-auto text-sm"
                onClick={() => navigate('/consultant-records/new')}
              >
                <Briefcase className="w-4 h-4 mr-2" />
                New Consultant Record
              </button>
              <button 
                className="btn-primary w-full sm:w-auto text-sm"
                onClick={() => navigate('/contracts/new')}
              >
                <Plus className="w-4 h-4 mr-2" />
                New Contract
              </button>
            </div>
          )
        }
        breadcrumbs={[
          { label: "Dashboard", href: "/dashboard" },
          { label: "Sales", href: "/sales" }
        ]}
      />

      {/* Sales Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <StatCard 
          title="Draft Contracts"
          value={contractsByStatus.draft.toString()}
          icon={FileText}
          color="blue"
        />

        <StatCard 
          title="Sent for Approval"
          value={contractsByStatus.sent.toString()}
          icon={TrendingUp}
          color="yellow"
        />

        <StatCard 
          title="Signed Contracts"
          value={contractsByStatus.signed.toString()}
          icon={Users}
          color="green"
        />

        <StatCard 
          title="Active Consultants"
          value={consultantStats.active.toString()}
          icon={Briefcase}
          color="purple"
        />
      </div>

      {/* Tab Navigation */}
      <div className="bg-white rounded-xl shadow p-4">
        <nav className="flex overflow-x-auto space-x-4 sm:space-x-8 border-b border-gray-200 pb-2">
          <button
            onClick={() => setActiveTab('candidates')}
            className={`py-2 px-3 border-b-2 font-medium text-sm whitespace-nowrap transition-colors ${
              activeTab === 'candidates'
                ? 'border-primary-500 text-primary-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            Candidates ({employees.length})
          </button>
          <button
            onClick={() => setActiveTab('contracts')}
            className={`py-2 px-3 border-b-2 font-medium text-sm whitespace-nowrap transition-colors ${
              activeTab === 'contracts'
                ? 'border-primary-500 text-primary-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            Contracts ({contracts.length})
          </button>
          <button
            onClick={() => setActiveTab('consultant_records')}
            className={`py-2 px-3 border-b-2 font-medium text-sm whitespace-nowrap transition-colors ${
              activeTab === 'consultant_records'
                ? 'border-primary-500 text-primary-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            Consultant Records ({consultantRecords.length})
          </button>
          <button
            onClick={() => setActiveTab('pipeline')}
            className={`py-2 px-3 border-b-2 font-medium text-sm whitespace-nowrap transition-colors ${
              activeTab === 'pipeline'
                ? 'border-primary-500 text-primary-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            Pipeline
          </button>
        </nav>
      </div>

      {/* Tab Content */}
      {activeTab === 'candidates' && (
        <LoadingWithTimeout
          isLoading={loading}
          error={error}
          onRetry={fetchData}
        >
          <Card
            title="Candidate Management"
            subtitle={`${employees.length} record${employees.length !== 1 ? 's' : ''} found`}
            icon={Users}
            variant="default"
            size="md"
          >
          {/* Desktop table view */}
          <div className="hidden lg:block responsive-table overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Name
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Email
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Phone
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {employees.length > 0 ? (
                  employees.map((employee) => (
                    <tr key={employee.id} className="h-16 hover:bg-gray-50 transition-colors duration-150">
                      <td className="px-4 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-semibold text-sm">
                            {employee.first_name && employee.last_name 
                              ? `${employee.first_name.charAt(0)}${employee.last_name.charAt(0)}`.toUpperCase()
                              : employee.email?.charAt(0)?.toUpperCase() || 'U'
                            }
                          </div>
                          <div className="ml-3">
                            <div className="text-sm font-semibold text-gray-900">
                              {employee.first_name && employee.last_name 
                                ? `${employee.first_name} ${employee.last_name}`
                                : employee.email?.split('@')[0] || 'Unknown User'
                              }
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{employee.email}</td>
                      <td className="px-4 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{employee.phone}</td>
                      <td className="px-4 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="w-2 h-2 rounded-full bg-green-500 mr-2"></div>
                          <span className="status-badge status-approved">
                            {employee.onboarding_status || 'Active'}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-4 whitespace-nowrap">
                        <div className="flex space-x-2">
                          <button
                            onClick={() => handleCreateContract(employee)}
                            className="btn-primary text-sm"
                          >
                            Create Employee
                          </button>
                          <button
                            onClick={() => navigate(`/onboarding/view/${employee.id}`)}
                            className="btn-secondary text-sm"
                          >
                            <Eye className="w-3 h-3 mr-1" />
                            View
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center text-gray-500">
                      No candidates found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Mobile card view */}
          <div className="lg:hidden">
            {employees.length > 0 ? (
              <div className="divide-y divide-gray-200">
                {employees.map((employee) => (
                  <div key={employee.id} className="p-4 space-y-3">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h4 className="text-sm font-medium text-gray-900">
                          {employee.first_name} {employee.last_name}
                        </h4>
                        <p className="text-sm text-gray-600 mt-1">{employee.email}</p>
                        <p className="text-sm text-gray-600">{employee.phone}</p>
                      </div>
                      <span className="status-badge status-approved ml-2">
                        {employee.onboarding_status || 'Active'}
                      </span>
                    </div>
                    <div className="flex flex-col space-y-2">
                      <button
                        onClick={() => handleCreateContract(employee)}
                        className="btn-primary text-sm w-full"
                      >
                        Create Employee
                      </button>
                      <button
                        onClick={() => navigate(`/onboarding/view/${employee.id}`)}
                        className="btn-secondary text-sm w-full"
                      >
                        <Eye className="w-3 h-3 mr-1" />
                        View Details
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-4 text-center text-gray-500">
                No candidates found
              </div>
            )}
          </div>
          </Card>
        </LoadingWithTimeout>
      )}

      {activeTab === 'contracts' && (
        <LoadingWithTimeout
          isLoading={loading}
          error={error}
          onRetry={fetchData}
        >
          <Card
            title="Contract Management"
            subtitle={`${contracts.length} record${contracts.length !== 1 ? 's' : ''} found`}
            icon={FileText}
            variant="default"
            size="md"
            actions={
              <div className="flex items-center space-x-2">
                <Filter className="w-4 h-4 text-gray-500" />
                <span className="text-sm text-gray-500">Filter</span>
              </div>
            }
          >
          {/* Desktop table view */}
          <div className="hidden lg:block responsive-table overflow-x-auto">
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
                    Status
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {contracts.length > 0 ? (
                  contracts.map((contract) => (
                    <tr key={contract.id} className="hover:bg-gray-50">
                      <td className="px-4 py-4 text-sm font-medium text-gray-900 table-row">
                        {contract.contract_number}
                      </td>
                      <td className="px-4 py-4 text-sm text-gray-900 table-row">{contract.candidate_name}</td>
                      <td className="px-4 py-4 text-sm text-gray-900 table-row">{contract.client_name}</td>
                      <td className="px-4 py-4 table-row">
                        <span className={`status-badge ${getContractStatusColor(contract.status)}`}>
                          {contract.status.replace('_', ' ')}
                        </span>
                      </td>
                      <td className="px-4 py-4 table-row">
                        <div className="flex space-x-2">
                          {canEdit && (
                            <button
                              onClick={() => navigate(`/contracts/edit/${contract.id}`)}
                              className="btn-secondary text-sm"
                            >
                              <Edit className="w-3 h-3 mr-1" />
                              Edit
                            </button>
                          )}
                          <button
                            onClick={() => navigate(`/contracts/view/${contract.id}`)}
                            className="btn-secondary text-sm"
                          >
                            <Eye className="w-3 h-3 mr-1" />
                            View
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center text-gray-500">
                      No contracts found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Mobile card view */}
          <div className="lg:hidden">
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
                      </div>
                      <span className={`status-badge ${getContractStatusColor(contract.status)} ml-2`}>
                        {contract.status.replace('_', ' ')}
                      </span>
                    </div>
                    <div className="flex flex-col space-y-2">
                      {canEdit && (
                        <button
                          onClick={() => navigate(`/contracts/edit/${contract.id}`)}
                          className="btn-secondary text-sm w-full"
                        >
                          <Edit className="w-3 h-3 mr-1" />
                          Edit Contract
                        </button>
                      )}
                      <button
                        onClick={() => navigate(`/contracts/view/${contract.id}`)}
                        className="btn-secondary text-sm w-full"
                      >
                        <Eye className="w-3 h-3 mr-1" />
                        View Details
                      </button>
                    </div>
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
      )}

      {activeTab === 'consultant_records' && (
        <LoadingWithTimeout
          isLoading={loading}
          error={error}
          onRetry={fetchData}
        >
          <Card
            title="Consultant Record Management"
            subtitle={`${consultantRecords.length} record${consultantRecords.length !== 1 ? 's' : ''} found`}
            icon={Briefcase}
            variant="default"
            size="md"
            actions={
              canEdit && (
                <button
                  onClick={() => navigate('/consultant-records/new')}
                  className="btn-primary text-sm w-full sm:w-auto"
                >
                  <Plus className="w-3 h-3 mr-1" />
                  New Record
                </button>
              )
            }
          >
          {/* Desktop table view */}
          <div className="hidden xl:block responsive-table overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Consultant Name
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Role
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Type
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Customer
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Bill Rate
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Margin
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {consultantRecords.length > 0 ? (
                  consultantRecords.map((record) => (
                    <tr key={record.id} className="hover:bg-gray-50">
                      <td className="px-4 py-4 text-sm font-medium text-gray-900">
                        {record.consultant_name}
                      </td>
                      <td className="px-4 py-4 text-sm text-gray-900">{record.role}</td>
                      <td className="px-4 py-4 text-sm text-gray-900">
                        <span className={`px-2 py-1 text-xs rounded-full ${
                          record.type === 'W2' ? 'bg-primary-100 text-primary-700' :
                          record.type === 'C2C' ? 'bg-success-100 text-success-600' :
                          'bg-purple-100 text-purple-800'
                        }`}>
                          {record.type}
                        </span>
                      </td>
                      <td className="px-4 py-4 text-sm text-gray-900">{record.customer}</td>
                      <td className="px-4 py-4 text-sm text-gray-900">${record.bill_rate}</td>
                      <td className="px-4 py-4 text-sm text-gray-900">
                        <span className={`font-medium ${
                          record.margin >= 0 ? 'text-success-600' : 'text-error-600'
                        }`}>
                          ${record.margin.toFixed(2)}
                        </span>
                      </td>
                      <td className="px-4 py-4">
                        <span className={`status-badge ${record.active ? 'bg-success-100 text-success-600' : 'bg-error-100 text-error-600'}`}>
                          {record.active ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td className="px-4 py-4">
                        <div className="flex space-x-2">
                          {canEdit && (
                            <button
                              onClick={() => navigate(`/consultant-records/edit/${record.id}`)}
                              className="btn-secondary text-sm"
                            >
                              <Edit className="w-3 h-3 mr-1" />
                              Edit
                            </button>
                          )}
                          <button
                            onClick={() => navigate(`/consultant-records/view/${record.id}`)}
                            className="btn-secondary text-sm"
                          >
                            <Eye className="w-3 h-3 mr-1" />
                            View
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={8} className="px-4 py-8 text-center text-gray-500">
                      No consultant records found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Mobile and tablet card view */}
          <div className="xl:hidden">
            {consultantRecords.length > 0 ? (
              <div className="divide-y divide-gray-200">
                {consultantRecords.map((record) => (
                  <div key={record.id} className="p-4 space-y-3">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h4 className="text-sm font-medium text-gray-900">
                          {record.consultant_name}
                        </h4>
                        <p className="text-sm text-gray-600 mt-1">{record.role}</p>
                        <p className="text-sm text-gray-600">{record.customer}</p>
                      </div>
                      <div className="flex flex-col items-end space-y-1 ml-2">
                        <span className={`px-2 py-1 text-xs rounded-full ${
                          record.type === 'W2' ? 'bg-primary-100 text-primary-700' :
                          record.type === 'C2C' ? 'bg-success-100 text-success-600' :
                          'bg-purple-100 text-purple-800'
                        }`}>
                          {record.type}
                        </span>
                        <span className={`status-badge ${record.active ? 'bg-success-100 text-success-600' : 'bg-error-100 text-error-600'}`}>
                          {record.active ? 'Active' : 'Inactive'}
                        </span>
                      </div>
                    </div>
                    <div className="flex justify-between items-center text-sm">
                      <span className="text-gray-600">Bill Rate: <span className="font-medium">${record.bill_rate}</span></span>
                      <span className={`font-medium ${
                        record.margin >= 0 ? 'text-success-600' : 'text-error-600'
                      }`}>
                        Margin: ${record.margin.toFixed(2)}
                      </span>
                    </div>
                    <div className="flex flex-col space-y-2">
                      {canEdit && (
                        <button
                          onClick={() => navigate(`/consultant-records/edit/${record.id}`)}
                          className="btn-secondary text-sm w-full"
                        >
                          <Edit className="w-3 h-3 mr-1" />
                          Edit Record
                        </button>
                      )}
                      <button
                        onClick={() => navigate(`/consultant-records/view/${record.id}`)}
                        className="btn-secondary text-sm w-full"
                      >
                        <Eye className="w-3 h-3 mr-1" />
                        View Details
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-4 text-center text-gray-500">
                No consultant records found
              </div>
            )}
          </div>
          </Card>
        </LoadingWithTimeout>
      )}

      {activeTab === 'pipeline' && (
        <LoadingWithTimeout
          isLoading={loading}
          error={error}
          onRetry={fetchData}
        >
          <Card
            title="Sales Pipeline"
            subtitle="Track your sales opportunities"
            icon={TrendingUp}
            variant="default"
            size="md"
          >
          <div className="p-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-primary-50 rounded-xl p-4">
                <h4 className="font-medium text-gray-900 mb-3">Draft ({contractsByStatus.draft})</h4>
                <div className="space-y-2">
                  {contracts.filter(c => c.status === 'draft').map(contract => (
                    <div key={contract.id} className="bg-white p-3 rounded border hover:shadow-md transition-shadow">
                      <p className="font-medium text-sm">{contract.candidate_name}</p>
                      <p className="text-xs text-gray-600">{contract.client_name}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-warning-50 rounded-xl p-4">
                <h4 className="font-medium text-gray-900 mb-3">Sent ({contractsByStatus.sent})</h4>
                <div className="space-y-2">
                  {contracts.filter(c => c.status === 'pending_approval').map(contract => (
                    <div key={contract.id} className="bg-white p-3 rounded border hover:shadow-md transition-shadow">
                      <p className="font-medium text-sm">{contract.candidate_name}</p>
                      <p className="text-xs text-gray-600">{contract.client_name}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-success-50 rounded-xl p-4">
                <h4 className="font-medium text-gray-900 mb-3">Signed ({contractsByStatus.signed})</h4>
                <div className="space-y-2">
                  {contracts.filter(c => c.status === 'approved' || c.status === 'active').map(contract => (
                    <div key={contract.id} className="bg-white p-3 rounded border hover:shadow-md transition-shadow">
                      <p className="font-medium text-sm">{contract.candidate_name}</p>
                      <p className="text-xs text-gray-600">{contract.client_name}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
          </Card>
        </LoadingWithTimeout>
      )}
    </div>
  );
};

export default SalesList;
