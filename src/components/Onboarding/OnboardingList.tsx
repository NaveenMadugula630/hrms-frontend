import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Users } from 'lucide-react';
import { onboardingApi } from '../../services/api';
import { EmployeeOnboarding } from '../../types';
import { useAuth } from '../../contexts/AuthContext';
import PageHeader from '../Common/PageHeader';
import Card from '../Common/Card';
import ActionButton from '../Common/ActionButton';
import LoadingWithTimeout from '../Common/LoadingWithTimeout';
import BulkUploadForm from '../ExcelUpload/BulkUploadForm';

const OnboardingList: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [onboardingData, setOnboardingData] = useState<EmployeeOnboarding[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const canEdit = user?.role === 'spoc' || user?.role === 'hr' || user?.role === 'admin' || user?.role === 'super_admin';
  const canView = canEdit || user?.role === 'recruiter';

  const fetchOnboardingData = async () => {
    if (!canView) {
      return;
    }
    
    try {
      setLoading(true);
      setError(null);
      const data = await onboardingApi.getAll({
        search: searchTerm,
        status: statusFilter,
      });
      setOnboardingData(data?.results || []);
    } catch (error: any) {
      console.error('Failed to fetch onboarding data:', error);
      setError(error.message || 'Failed to load onboarding data. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOnboardingData();
  }, [searchTerm, statusFilter]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'status-approved';
      case 'in_progress':
        return 'status-active';
      case 'pending':
        return 'status-pending';
      default:
        return 'status-pending';
    }
  };

  const handleBulkUpload = (_count: number) => {
    fetchOnboardingData();
  };

  const onboardingTemplateColumns = [
    'employee_id',
    'employee_name',
    'email',
    'phone',
    'start_date',
    'department',
    'position',
    'manager',
    'status',
    'emergency_contact'
  ];

  return (
    <div className="space-y-4">
      <PageHeader
        title="HR Module"
        subtitle="Manage employee onboarding process and track progress"
        icon={Users}
        actions={
          <div className="flex items-center space-x-3">
            <BulkUploadForm
              module="onboarding"
              onUploadComplete={handleBulkUpload}
              templateColumns={onboardingTemplateColumns}
            />
            <ActionButton
              action="add"
              label="New Employee"
              onClick={() => navigate('/onboarding/new')}
              size="md"
            />
          </div>
        }
        breadcrumbs={[
          { label: "Dashboard", href: "/dashboard" },
          { label: "HR Module", href: "/onboarding" }
        ]}
      />

      <Card
        title="Filters"
        icon={Search}
        variant="default"
        size="md"
      >
        {/* Desktop filter layout */}
        <div className="hidden lg:block">
          <div className="bg-gradient-to-br from-white via-gray-50 to-white p-4 rounded-xl shadow-lg border border-gray-100 table-form">
            <table>
              <tbody>
                <tr>
                  <td className="w-full sm:w-1/4">Search:</td>
                  <td>
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                      <input
                        type="text"
                        placeholder="Search by name, email, or employee ID..."
                        className="form-input pl-10 w-full"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                      />
                    </div>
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
                      <option value="pending">Pending</option>
                      <option value="in_progress">In Progress</option>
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
            <label className="block text-sm font-medium text-gray-700 mb-2">Search</label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input
                type="text"
                placeholder="Search by name, email, or employee ID..."
                className="form-input pl-10 w-full"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Status Filter</label>
            <select
              className="form-select w-full"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="">All Statuses</option>
              <option value="pending">Pending</option>
              <option value="in_progress">In Progress</option>
              <option value="completed">Completed</option>
            </select>
          </div>
        </div>
      </Card>

      <LoadingWithTimeout
        isLoading={loading}
        error={error}
        onRetry={fetchOnboardingData}
      >
        <Card
          title="Onboarding Records"
          subtitle={`${onboardingData.length} employee${onboardingData.length !== 1 ? 's' : ''} found`}
          icon={Users}
          variant="default"
          size="md"
        >
        
        {/* Desktop table view */}
        <div className="hidden xl:block responsive-table overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Employee
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Position
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Department
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Start Date
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  SPOC
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Progress
                </th>
                {canEdit && (
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                )}
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {onboardingData.length > 0 ? (
                onboardingData.map((employee) => {
                  const completedTasks = Object.values(employee.checklist_completed).filter(Boolean).length;
                  const totalTasks = Object.keys(employee.checklist_completed).length;
                  const progressPercentage = (completedTasks / totalTasks) * 100;

                  return (
                    <tr key={employee.id} className="h-16 hover:bg-gray-50 transition-colors duration-150">
                      <td className="px-4 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-semibold text-sm">
                            {`${employee.first_name?.charAt(0) || ''}${employee.last_name?.charAt(0) || ''}`.toUpperCase()}
                          </div>
                          <div className="ml-3">
                            <div className="text-sm font-semibold text-gray-900">
                              {employee.first_name} {employee.last_name}
                            </div>
                            <div className="text-xs text-gray-500">{employee.email}</div>
                            <div className="text-xs text-gray-400">ID: {employee.employee_id}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{employee.position}</td>
                      <td className="px-4 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{employee.department}</td>
                      <td className="px-4 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        {new Date(employee.start_date).toLocaleDateString()}
                      </td>
                      <td className="px-4 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className={`w-2 h-2 rounded-full mr-2 ${
                            (employee.onboarding_status || 'pending') === 'completed' ? 'bg-green-500' :
                            (employee.onboarding_status || 'pending') === 'in_progress' ? 'bg-blue-500' :
                            'bg-yellow-500'
                          }`}></div>
                          <span className={`status-badge ${getStatusColor(employee.onboarding_status || 'pending')}`}>
                            {(employee.onboarding_status || 'pending').replace('_', ' ')}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        {employee.spoc_assigned || 'Not Assigned'}
                      </td>
                      <td className="px-4 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="w-full bg-gray-200 rounded-full h-2 mr-2">
                            <div
                              className="bg-primary-600 h-2 rounded-full"
                              style={{ width: `${progressPercentage}%` }}
                            ></div>
                          </div>
                          <span className="text-xs text-gray-600">
                            {completedTasks}/{totalTasks}
                          </span>
                        </div>
                      </td>
                      {canEdit && (
                        <td className="px-4 py-4 whitespace-nowrap">
                          <div className="flex space-x-2">
                            <ActionButton
                              action="edit"
                              onClick={() => navigate(`/onboarding/edit/${employee.employee_id}`)}
                              size="sm"
                            />
                          </div>
                        </td>
                      )}
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={canEdit ? 8 : 7} className="px-4 py-8 text-center text-gray-500">
                    No onboarding records found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Mobile and tablet card view */}
        <div className="xl:hidden">
          {onboardingData.length > 0 ? (
            <div className="divide-y divide-gray-200">
              {onboardingData.map((employee) => {
                const completedTasks = Object.values(employee.checklist_completed).filter(Boolean).length;
                const totalTasks = Object.keys(employee.checklist_completed).length;
                const progressPercentage = (completedTasks / totalTasks) * 100;

                return (
                  <div key={employee.id} className="p-4 space-y-3">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h4 className="text-sm font-medium text-gray-900">
                          {employee.first_name} {employee.last_name}
                        </h4>
                        <p className="text-sm text-gray-600 mt-1">{employee.email}</p>
                        <p className="text-xs text-gray-400">ID: {employee.employee_id}</p>
                      </div>
                      <span className={`status-badge ${getStatusColor(employee.onboarding_status || 'pending')} ml-2`}>
                        {(employee.onboarding_status || 'pending').replace('_', ' ')}
                      </span>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-3 text-sm">
                      <div>
                        <span className="text-gray-600">Position:</span>
                        <div className="font-medium">{employee.position}</div>
                      </div>
                      <div>
                        <span className="text-gray-600">Department:</span>
                        <div className="font-medium">{employee.department}</div>
                      </div>
                      <div>
                        <span className="text-gray-600">Start Date:</span>
                        <div className="font-medium">{new Date(employee.start_date).toLocaleDateString()}</div>
                      </div>
                      <div>
                        <span className="text-gray-600">SPOC:</span>
                        <div className="font-medium">{employee.spoc_assigned || 'Not Assigned'}</div>
                      </div>
                    </div>

                    <div>
                      <div className="flex items-center justify-between text-sm mb-2">
                        <span className="text-gray-600">Progress</span>
                        <span className="font-medium">{completedTasks}/{totalTasks} tasks</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div
                          className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                          style={{ width: `${progressPercentage}%` }}
                        ></div>
                      </div>
                    </div>

                    {canEdit && (
                      <div className="pt-2">
                        <ActionButton
                          action="edit"
                          label="Edit Employee"
                          onClick={() => navigate(`/onboarding/edit/${employee.employee_id}`)}
                          size="sm"
                          fullWidth={true}
                        />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="p-4 text-center text-gray-500">
              No onboarding records found
            </div>
          )}
        </div>
        </Card>
      </LoadingWithTimeout>
    </div>
  );
};

export default OnboardingList;
