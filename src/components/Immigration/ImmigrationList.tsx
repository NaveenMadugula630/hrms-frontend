import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle, XCircle, AlertTriangle, Clock, Plane, Filter } from 'lucide-react';
import { immigrationApi } from '../../services/api';
import { Immigration } from '../../types';
import { useAuth } from '../../contexts/AuthContext';
import PageHeader from '../Common/PageHeader';
import Card from '../Common/Card';
import ActionButton from '../Common/ActionButton';
import LoadingWithTimeout from '../Common/LoadingWithTimeout';

const ImmigrationList: React.FC = () => {
  const navigate = useNavigate();
  const [immigrations, setImmigrations] = useState<Immigration[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState('');
  const [employeeFilter, setEmployeeFilter] = useState('');
  const { user } = useAuth();

  const canCreate = user?.role === 'hr' || user?.role === 'admin' || user?.role === 'super_admin';
  const canEdit = user?.role === 'hr' || user?.role === 'admin' || user?.role === 'super_admin';
  const canView = canEdit || user?.role === 'ceo';

  const fetchImmigrations = async () => {
    try {
      setLoading(true);
      setError(null);
      const params: any = {};
      if (statusFilter) params.visa_status = statusFilter;
      if (employeeFilter) params.employee_id = employeeFilter;

      const data = await immigrationApi.getAll(params);
      setImmigrations(data?.results || []);
    } catch (error: any) {
      console.error('Failed to fetch immigration records:', error);
      setError(error.message || 'Failed to load immigration records. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchImmigrations();
  }, [statusFilter, employeeFilter]);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'active':
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'expired':
        return <XCircle className="w-4 h-4 text-red-500" />;
      case 'pending':
        return <Clock className="w-4 h-4 text-blue-500" />;
      case 'rejected':
        return <XCircle className="w-4 h-4 text-red-500" />;
      default:
        return <Clock className="w-4 h-4 text-gray-500" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'status-approved';
      case 'expired':
      case 'rejected':
        return 'status-rejected';
      case 'pending':
        return 'status-active';
      default:
        return 'status-pending';
    }
  };

  const getComplianceIcon = (status: string) => {
    switch (status) {
      case 'compliant':
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'non_compliant':
        return <XCircle className="w-4 h-4 text-red-500" />;
      case 'pending_review':
        return <AlertTriangle className="w-4 h-4 text-yellow-500" />;
      default:
        return <Clock className="w-4 h-4 text-gray-500" />;
    }
  };

  const getComplianceColor = (status: string) => {
    switch (status) {
      case 'compliant':
        return 'status-approved';
      case 'non_compliant':
        return 'status-rejected';
      case 'pending_review':
        return 'status-pending';
      default:
        return 'status-pending';
    }
  };

  const isExpiringWithin30Days = (expirationDate: string) => {
    const expiry = new Date(expirationDate);
    const today = new Date();
    const thirtyDaysFromNow = new Date(today.getTime() + (30 * 24 * 60 * 60 * 1000));
    return expiry <= thirtyDaysFromNow && expiry >= today;
  };

  const isExpired = (expirationDate: string) => {
    const expiry = new Date(expirationDate);
    const today = new Date();
    return expiry < today;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-sm text-gray-600">Loading immigration records...</div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <PageHeader
        title="Immigration"
        subtitle="Manage visa status, compliance, and immigration records"
        icon={Plane}
        actions={
          canCreate ? (
            <ActionButton
              action="add"
              label="New Immigration Record"
              onClick={() => navigate('/immigration/new')}
              size="md"
            />
          ) : undefined
        }
        breadcrumbs={[
          { label: "Dashboard", href: "/dashboard" },
          { label: "Immigration", href: "/immigration" }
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
                  <td className="w-full sm:w-1/4">Employee Filter:</td>
                  <td>
                    <input
                      type="text"
                      className="form-input w-full"
                      value={employeeFilter}
                      onChange={(e) => setEmployeeFilter(e.target.value)}
                      placeholder="Filter by employee ID"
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
                      <option value="active">Active</option>
                      <option value="expired">Expired</option>
                      <option value="pending">Pending</option>
                      <option value="rejected">Rejected</option>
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
            <label className="block text-sm font-medium text-gray-700 mb-2">Employee Filter</label>
            <input
              type="text"
              className="form-input w-full"
              value={employeeFilter}
              onChange={(e) => setEmployeeFilter(e.target.value)}
              placeholder="Filter by employee ID"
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
              <option value="active">Active</option>
              <option value="expired">Expired</option>
              <option value="pending">Pending</option>
              <option value="rejected">Rejected</option>
            </select>
          </div>
        </div>
      </Card>

      <LoadingWithTimeout
        isLoading={loading}
        error={error}
        onRetry={fetchImmigrations}
      >
        <Card
          title="Immigration Records"
          subtitle={`${immigrations.length} record${immigrations.length !== 1 ? 's' : ''} found`}
          icon={Plane}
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
                    Visa Type
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Issue Date
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Expiry Date
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Compliance
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Alerts
                  </th>
                  {canView && (
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  )}
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {immigrations.length > 0 ? (
                  immigrations.map((immigration) => (
                    <tr key={immigration.id} className="h-16 hover:bg-gray-50 transition-colors duration-150">
                      <td className="px-4 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-green-500 to-teal-600 flex items-center justify-center text-white font-semibold text-sm">
                            {immigration.employee_id?.slice(-2) || 'EE'}
                          </div>
                          <div className="ml-3">
                            <div className="text-sm font-semibold text-gray-900">{immigration.employee_id}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{immigration.visa_type}</td>
                      <td className="px-4 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className={`w-2 h-2 rounded-full mr-2 ${
                            immigration.visa_status === 'pending' ? 'bg-green-500' :
                            immigration.visa_status === 'rejected' ? 'bg-red-500' :
                            immigration.visa_status === 'expired' ? 'bg-red-500' :
                            'bg-yellow-500'
                          }`}></div>
                          {getStatusIcon(immigration.visa_status)}
                          <span className={`status-badge ${getStatusColor(immigration.visa_status)} ml-2`}>
                            {immigration.visa_status}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        {new Date(immigration.issue_date).toLocaleDateString()}
                      </td>
                      <td className="px-4 py-4 whitespace-nowrap text-sm font-medium">
                        <span className={
                          isExpired(immigration.expiration_date) ? 'text-red-600 font-semibold' :
                          isExpiringWithin30Days(immigration.expiration_date) ? 'text-yellow-600 font-semibold' :
                          'text-gray-900 font-medium'
                        }>
                          {new Date(immigration.expiration_date).toLocaleDateString()}
                        </span>
                      </td>
                      <td className="px-4 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className={`w-2 h-2 rounded-full mr-2 ${
                            immigration.compliance_status === 'compliant' ? 'bg-green-500' :
                            immigration.compliance_status === 'pending_review' ? 'bg-yellow-500' :
                            'bg-red-500'
                          }`}></div>
                          {getComplianceIcon(immigration.compliance_status)}
                          <span className={`status-badge ${getComplianceColor(immigration.compliance_status)} ml-2`}>
                            {immigration.compliance_status.replace('_', ' ')}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-4 whitespace-nowrap">
                        {isExpired(immigration.expiration_date) && (
                          <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-red-100 text-red-800">
                            <XCircle className="w-3 h-3 mr-1" />
                            Expired
                          </span>
                        )}
                        {isExpiringWithin30Days(immigration.expiration_date) && !isExpired(immigration.expiration_date) && (
                          <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                            <AlertTriangle className="w-3 h-3 mr-1" />
                            Expiring Soon
                          </span>
                        )}
                      </td>
                      {canView && (
                        <td className="px-4 py-4 whitespace-nowrap">
                          <div className="flex space-x-2">
                            {canEdit && (
                              <ActionButton
                                action="edit"
                                onClick={() => navigate(`/immigration/edit/${immigration.id}`)}
                                size="sm"
                              />
                            )}
                            <ActionButton
                              action="view"
                              onClick={() => navigate(`/immigration/view/${immigration.id}`)}
                              size="sm"
                            />
                          </div>
                        </td>
                      )}
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={canView ? 8 : 7} className="px-4 py-8 text-center text-gray-500">
                      No immigration records found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Mobile and tablet card view */}
          <div className="xl:hidden">
            {immigrations.length > 0 ? (
              <div className="divide-y divide-gray-200">
                {immigrations.map((immigration) => (
                  <div key={immigration.id} className="p-4 space-y-3">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h4 className="text-sm font-medium text-gray-900">
                          {immigration.employee_id}
                        </h4>
                        <p className="text-sm text-gray-600 mt-1">{immigration.visa_type}</p>
                      </div>
                      <div className="flex items-center ml-2">
                        {getStatusIcon(immigration.visa_status)}
                        <span className={`status-badge ${getStatusColor(immigration.visa_status)} ml-1`}>
                          {immigration.visa_status}
                        </span>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-3 text-sm">
                      <div>
                        <span className="text-gray-600">Issue Date:</span>
                        <div className="font-medium">{new Date(immigration.issue_date).toLocaleDateString()}</div>
                      </div>
                      <div>
                        <span className="text-gray-600">Expiry Date:</span>
                        <div className={`font-medium ${
                          isExpired(immigration.expiration_date) ? 'text-red-600' :
                          isExpiringWithin30Days(immigration.expiration_date) ? 'text-yellow-600' :
                          'text-gray-900'
                        }`}>
                          {new Date(immigration.expiration_date).toLocaleDateString()}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="flex items-center">
                        {getComplianceIcon(immigration.compliance_status)}
                        <span className={`status-badge ${getComplianceColor(immigration.compliance_status)} ml-2`}>
                          {immigration.compliance_status.replace('_', ' ')}
                        </span>
                      </div>
                      <div className="flex flex-col space-y-1">
                        {isExpired(immigration.expiration_date) && (
                          <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-red-100 text-red-800">
                            <XCircle className="w-3 h-3 mr-1" />
                            Expired
                          </span>
                        )}
                        {isExpiringWithin30Days(immigration.expiration_date) && !isExpired(immigration.expiration_date) && (
                          <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                            <AlertTriangle className="w-3 h-3 mr-1" />
                            Expiring Soon
                          </span>
                        )}
                      </div>
                    </div>

                    {canView && (
                      <div className="flex flex-col space-y-2 pt-2">
                        {canEdit && (
                          <ActionButton
                            action="edit"
                            label="Edit Immigration Record"
                            onClick={() => navigate(`/immigration/edit/${immigration.id}`)}
                            size="sm"
                            fullWidth={true}
                          />
                        )}
                        <ActionButton
                          action="view"
                          label="View Details"
                          onClick={() => navigate(`/immigration/view/${immigration.id}`)}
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
                No immigration records found
              </div>
            )}
          </div>
        </Card>
      </LoadingWithTimeout>
    </div>
  );
};

export default ImmigrationList;
