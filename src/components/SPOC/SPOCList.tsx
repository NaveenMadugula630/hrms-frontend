import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Users, CheckCircle, Clock, AlertTriangle, Filter, UserCheck } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import ActionButton from '../Common/ActionButton';
import PageHeader from '../Common/PageHeader';
import Card from '../Common/Card';

interface SPOCAssignment {
  id: number;
  spoc_name: string;
  spoc_email: string;
  assigned_employees: string[];
  pending_tasks: number;
  completed_tasks: number;
  total_tasks: number;
  status: 'active' | 'inactive';
  created_at: string;
  updated_at: string;
}

const SPOCList: React.FC = () => {
  const navigate = useNavigate();
  const [spocAssignments, setSPOCAssignments] = useState<SPOCAssignment[]>([]);
  const [loading, setLoading] = useState(true);
  const [nameFilter, setNameFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const { user } = useAuth();

  const canEdit = user?.role === 'spoc' || user?.role === 'admin';
  const canView = user?.role === 'admin' || user?.role === 'spoc';

  useEffect(() => {
    if (!canView) return;

    const fetchSPOCAssignments = async () => {
      try {
        setLoading(true);
        
        const mockData: SPOCAssignment[] = [
          {
            id: 1,
            spoc_name: 'John Smith',
            spoc_email: 'john.smith@tekgence.com',
            assigned_employees: ['EMP001', 'EMP002', 'EMP003'],
            pending_tasks: 5,
            completed_tasks: 12,
            total_tasks: 17,
            status: 'active',
            created_at: '2024-01-15T10:00:00Z',
            updated_at: '2024-01-20T14:30:00Z'
          },
          {
            id: 2,
            spoc_name: 'Sarah Johnson',
            spoc_email: 'sarah.johnson@tekgence.com',
            assigned_employees: ['EMP004', 'EMP005'],
            pending_tasks: 3,
            completed_tasks: 8,
            total_tasks: 11,
            status: 'active',
            created_at: '2024-01-10T09:00:00Z',
            updated_at: '2024-01-18T16:45:00Z'
          },
          {
            id: 3,
            spoc_name: 'Mike Davis',
            spoc_email: 'mike.davis@tekgence.com',
            assigned_employees: ['EMP006'],
            pending_tasks: 0,
            completed_tasks: 5,
            total_tasks: 5,
            status: 'inactive',
            created_at: '2024-01-05T11:00:00Z',
            updated_at: '2024-01-15T12:00:00Z'
          }
        ];

        let filteredData = mockData;
        
        if (nameFilter) {
          filteredData = filteredData.filter(spoc => 
            spoc.spoc_name.toLowerCase().includes(nameFilter.toLowerCase()) ||
            spoc.spoc_email.toLowerCase().includes(nameFilter.toLowerCase())
          );
        }
        
        if (statusFilter) {
          filteredData = filteredData.filter(spoc => spoc.status === statusFilter);
        }

        setSPOCAssignments(filteredData);
      } catch (error) {
        console.error('Failed to fetch SPOC assignments:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchSPOCAssignments();
  }, [nameFilter, statusFilter, canView]);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'active':
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'inactive':
        return <Clock className="w-4 h-4 text-gray-500" />;
      default:
        return <AlertTriangle className="w-4 h-4 text-yellow-500" />;
    }
  };

  const getTaskStatusColor = (pending: number, total: number) => {
    if (total === 0) return 'text-gray-500';
    const completionRate = ((total - pending) / total) * 100;
    if (completionRate >= 80) return 'text-green-600';
    if (completionRate >= 50) return 'text-yellow-600';
    return 'text-red-600';
  };

  if (!canView) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-sm text-red-600">You do not have permission to access SPOC Management</div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-sm text-gray-600">Loading SPOC assignments...</div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <PageHeader
        title="SPOC Management"
        subtitle="Manage SPOC assignments, track tasks, and monitor employee progress"
        icon={UserCheck}
        actions={
          canEdit ? (
            <ActionButton
              action="add"
              label="New SPOC Assignment"
              onClick={() => navigate('/spoc/new')}
              size="md"
            />
          ) : undefined
        }
        breadcrumbs={[
          { label: "Dashboard", href: "/dashboard" },
          { label: "SPOC Management", href: "/spoc" }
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
                  <td className="form-label w-full sm:w-1/4">Name/Email Filter:</td>
                  <td className="form-input-cell">
                    <input
                      type="text"
                      className="form-input w-full"
                      placeholder="Filter by SPOC name or email"
                      value={nameFilter}
                      onChange={(e) => setNameFilter(e.target.value)}
                    />
                  </td>
                </tr>
                <tr>
                  <td className="form-label">Status Filter:</td>
                  <td className="form-input-cell">
                    <select
                      className="form-select w-full"
                      value={statusFilter}
                      onChange={(e) => setStatusFilter(e.target.value)}
                    >
                      <option value="">All Statuses</option>
                      <option value="active">Active</option>
                      <option value="inactive">Inactive</option>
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
            <label className="block text-sm font-medium text-gray-700 mb-2">Name/Email Filter</label>
            <input
              type="text"
              className="form-input w-full"
              placeholder="Filter by SPOC name or email"
              value={nameFilter}
              onChange={(e) => setNameFilter(e.target.value)}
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
              <option value="inactive">Inactive</option>
            </select>
          </div>
        </div>
      </Card>

      <Card
        title="SPOC Assignments"
        subtitle={`${spocAssignments.length} assignment${spocAssignments.length !== 1 ? 's' : ''} found`}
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
                  SPOC Name
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Email
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Assigned Employees
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Tasks Status
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Completion Rate
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Last Updated
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {spocAssignments.length > 0 ? (
                spocAssignments.map((spoc) => {
                  const initials = spoc.spoc_name?.split(' ').map(n => n.charAt(0)).join('').toUpperCase() || 'SP';
                  return (
                    <tr key={spoc.id} className="h-16 hover:bg-gray-50 transition-colors duration-150">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-orange-500 to-red-600 flex items-center justify-center text-white font-semibold text-sm">
                            {initials}
                          </div>
                          <div className="ml-3">
                            <div className="text-sm font-semibold text-gray-900">{spoc.spoc_name}</div>
                            <div className="text-xs text-gray-500">SPOC</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {spoc.spoc_email}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        <div className="flex items-center">
                          <Users className="w-4 h-4 mr-2 text-gray-400" />
                          <span className="font-medium">{spoc.assigned_employees.length}</span>
                          <span className="text-gray-500 ml-1">employees</span>
                        </div>
                        <div className="text-xs text-gray-500 mt-1">
                          {spoc.assigned_employees.slice(0, 3).join(', ')}
                          {spoc.assigned_employees.length > 3 && '...'}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm">
                        <div className="space-y-1">
                          <div className="flex items-center">
                            <Clock className="w-3 h-3 mr-1 text-yellow-500" />
                            <span className="text-yellow-600 font-medium">{spoc.pending_tasks} pending</span>
                          </div>
                          <div className="flex items-center">
                            <CheckCircle className="w-3 h-3 mr-1 text-green-500" />
                            <span className="text-green-600 font-medium">{spoc.completed_tasks} completed</span>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm">
                        <div className={`font-semibold text-lg ${getTaskStatusColor(spoc.pending_tasks, spoc.total_tasks)}`}>
                          {spoc.total_tasks > 0 
                            ? `${Math.round(((spoc.total_tasks - spoc.pending_tasks) / spoc.total_tasks) * 100)}%`
                            : '0%'
                          }
                        </div>
                        <div className="text-xs text-gray-500">
                          {spoc.total_tasks} total tasks
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className={`w-2 h-2 rounded-full mr-2 ${
                            spoc.status === 'active' ? 'bg-green-500' : 'bg-gray-500'
                          }`}></div>
                          {getStatusIcon(spoc.status)}
                          <span className={`status-badge ml-2 ${
                            spoc.status === 'active' ? 'status-approved' : 'status-pending'
                          }`}>
                            {spoc.status}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {new Date(spoc.updated_at).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex space-x-2">
                          {canEdit && (
                            <ActionButton
                              action="edit"
                              onClick={() => navigate(`/spoc/edit/${spoc.id}`)}
                              size="sm"
                            />
                          )}
                          <ActionButton
                            action="view"
                            onClick={() => navigate(`/spoc/view/${spoc.id}`)}
                            size="sm"
                          />
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={8} className="px-6 py-12 text-center">
                    <div className="flex flex-col items-center">
                      <Users className="w-12 h-12 text-gray-400 mb-4" />
                      <h3 className="text-lg font-medium text-gray-900 mb-2">No SPOC assignments found</h3>
                      <p className="text-gray-500">Get started by creating a new SPOC assignment.</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Mobile and tablet card view */}
        <div className="xl:hidden">
          {spocAssignments.length > 0 ? (
            <div className="divide-y divide-gray-200">
              {spocAssignments.map((spoc) => (
                <div key={spoc.id} className="p-4 space-y-3">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h4 className="text-sm font-medium text-gray-900">
                        {spoc.spoc_name}
                      </h4>
                      <p className="text-sm text-gray-600 mt-1">{spoc.spoc_email}</p>
                    </div>
                    <div className="flex items-center ml-2">
                      {getStatusIcon(spoc.status)}
                      <span className={`status-badge ml-1 ${
                        spoc.status === 'active' ? 'status-approved' : 'status-pending'
                      }`}>
                        {spoc.status}
                      </span>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div>
                      <span className="text-gray-600">Assigned Employees:</span>
                      <div className="flex items-center mt-1">
                        <Users className="w-4 h-4 mr-2 text-gray-400" />
                        <span className="font-medium">{spoc.assigned_employees.length}</span>
                        <span className="text-gray-500 ml-1">employees</span>
                      </div>
                      <div className="text-xs text-gray-500 mt-1">
                        {spoc.assigned_employees.slice(0, 2).join(', ')}
                        {spoc.assigned_employees.length > 2 && '...'}
                      </div>
                    </div>
                    <div>
                      <span className="text-gray-600">Completion Rate:</span>
                      <div className={`font-medium mt-1 ${getTaskStatusColor(spoc.pending_tasks, spoc.total_tasks)}`}>
                        {spoc.total_tasks > 0 
                          ? `${Math.round(((spoc.total_tasks - spoc.pending_tasks) / spoc.total_tasks) * 100)}%`
                          : '0%'
                        }
                      </div>
                      <div className="text-xs text-gray-500">
                        {spoc.total_tasks} total tasks
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center">
                        <Clock className="w-3 h-3 mr-1 text-yellow-500" />
                        <span className="text-yellow-600 text-sm">{spoc.pending_tasks} pending</span>
                      </div>
                      <div className="flex items-center">
                        <CheckCircle className="w-3 h-3 mr-1 text-green-500" />
                        <span className="text-green-600 text-sm">{spoc.completed_tasks} completed</span>
                      </div>
                    </div>
                    <div className="text-xs text-gray-500">
                      Last updated: {new Date(spoc.updated_at).toLocaleDateString()}
                    </div>
                  </div>

                  <div className="flex flex-col space-y-2 pt-2">
                    {canEdit && (
                      <ActionButton
                        action="edit"
                        label="Edit SPOC Assignment"
                        onClick={() => navigate(`/spoc/edit/${spoc.id}`)}
                        size="sm"
                        fullWidth={true}
                      />
                    )}
                    <ActionButton
                      action="view"
                      label="View Details"
                      onClick={() => navigate(`/spoc/view/${spoc.id}`)}
                      size="sm"
                      fullWidth={true}
                    />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-4 text-center text-gray-500">
              No SPOC assignments found
            </div>
          )}
        </div>
      </Card>
    </div>
  );
};

export default SPOCList;
