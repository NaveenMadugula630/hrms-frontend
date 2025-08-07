import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Clock, CheckCircle, XCircle, Calendar, Filter } from 'lucide-react';
import { timesheetApi } from '../../services/api';
import { Timesheet } from '../../types';
import { useAuth } from '../../contexts/AuthContext';
import { canEditModule } from '../../utils/rbac';
import PageHeader from '../Common/PageHeader';
import Card from '../Common/Card';
import ActionButton from '../Common/ActionButton';
import BulkUploadForm from '../ExcelUpload/BulkUploadForm';

const TimesheetList: React.FC = () => {
  const navigate = useNavigate();
  const [timesheets, setTimesheets] = useState<Timesheet[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [monthFilter, setMonthFilter] = useState('');
  const { user } = useAuth();

  const canEdit = user?.role ? canEditModule(user.role, 'timesheets') : false;
  const canApprove = user?.role ? ['hr', 'super_admin', 'admin'].includes(user.role) : false;

  useEffect(() => {
    const fetchTimesheets = async () => {
      try {
        const params: any = {};
        if (statusFilter) params.status = statusFilter;
        if (monthFilter) params.month = monthFilter;
        if (user?.role === 'employee') params.employee_id = user.username;

        const data = await timesheetApi.getAll(params);
        setTimesheets(data?.results || []);
      } catch (error) {
        console.error('Failed to fetch timesheets:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchTimesheets();
  }, [statusFilter, monthFilter, user]);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'approved':
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'rejected':
      case 'pushback':
        return <XCircle className="w-4 h-4 text-red-500" />;
      case 'submitted':
        return <Clock className="w-4 h-4 text-blue-500" />;
      default:
        return <Clock className="w-4 h-4 text-gray-500" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'approved':
        return 'status-approved';
      case 'rejected':
      case 'pushback':
        return 'status-rejected';
      case 'submitted':
        return 'status-active';
      default:
        return 'status-pending';
    }
  };

  const handleApprove = async (timesheetId: number) => {
    try {
      await timesheetApi.approve(timesheetId);
      const data = await timesheetApi.getAll();
      setTimesheets(data?.results || []);
    } catch (error) {
      console.error('Failed to approve timesheet:', error);
    }
  };

  const handlePushback = async (timesheetId: number) => {
    const reason = prompt('Please provide a reason for pushback:');
    if (reason) {
      try {
        await timesheetApi.pushback(timesheetId, reason);
        const data = await timesheetApi.getAll();
        setTimesheets(data?.results || []);
      } catch (error) {
        console.error('Failed to pushback timesheet:', error);
      }
    }
  };

  const handleBulkUpload = async (_count: number) => {
    try {
      const params: any = {};
      if (statusFilter) params.status = statusFilter;
      if (monthFilter) params.month = monthFilter;
      if (user?.role === 'employee') params.employee_id = user.username;

      const data = await timesheetApi.getAll(params);
      setTimesheets(data?.results || []);
    } catch (error) {
      console.error('Failed to refresh timesheets after bulk upload:', error);
    }
  };

  const timesheetTemplateColumns = [
    'employee_id',
    'month',
    'total_hours',
    'billable_hours',
    'overtime_hours',
    'status',
    'project_name',
    'client_name',
    'notes'
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-sm text-gray-600">Loading timesheets...</div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <PageHeader
        title="Timesheets"
        subtitle="Manage monthly timesheets, hours, and approvals"
        icon={Calendar}
        actions={
          canEdit ? (
            <div className="flex items-center space-x-3">
              <BulkUploadForm
                module="timesheets"
                onUploadComplete={handleBulkUpload}
                templateColumns={timesheetTemplateColumns}
              />
              <ActionButton
                action="add"
                label="New Timesheet"
                onClick={() => navigate('/timesheets/new')}
                size="md"
              />
            </div>
          ) : undefined
        }
        breadcrumbs={[
          { label: "Dashboard", href: "/dashboard" },
          { label: "Timesheets", href: "/timesheets" }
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
                  <td className="w-full sm:w-1/4">Month Filter:</td>
                  <td>
                    <input
                      type="month"
                      className="form-input w-full"
                      value={monthFilter}
                      onChange={(e) => setMonthFilter(e.target.value)}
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
                      <option value="submitted">Submitted</option>
                      <option value="approved">Approved</option>
                      <option value="rejected">Rejected</option>
                      <option value="pushback">Pushback</option>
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
            <label className="block text-sm font-medium text-gray-700 mb-2">Month Filter</label>
            <input
              type="month"
              className="form-input w-full"
              value={monthFilter}
              onChange={(e) => setMonthFilter(e.target.value)}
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
              <option value="submitted">Submitted</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
              <option value="pushback">Pushback</option>
            </select>
          </div>
        </div>
      </Card>

      <Card
        title="Timesheet Records"
        subtitle={`${timesheets.length} record${timesheets.length !== 1 ? 's' : ''} found`}
        icon={Calendar}
        variant="default"
        size="md"
      >
        
        {/* Desktop table view */}
        <div className="hidden xl:block overflow-x-auto">
          <div className="min-w-full bg-white shadow-sm rounded-lg border border-gray-200">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gradient-to-r from-gray-50 to-gray-100">
                <tr>
                  <th className="px-4 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider w-32">
                    Employee
                  </th>
                  <th className="px-4 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider w-28">
                    Month
                  </th>
                  <th className="px-4 py-4 text-center text-xs font-semibold text-gray-600 uppercase tracking-wider w-24">
                    Total Hours
                  </th>
                  <th className="px-4 py-4 text-center text-xs font-semibold text-gray-600 uppercase tracking-wider w-24">
                    Billable Hours
                  </th>
                  <th className="px-4 py-4 text-center text-xs font-semibold text-gray-600 uppercase tracking-wider w-20">
                    Overtime
                  </th>
                  <th className="px-4 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider w-32">
                    Status
                  </th>
                  <th className="px-4 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider w-28">
                    Submitted
                  </th>
                  {(canEdit || canApprove) && (
                    <th className="px-4 py-4 text-center text-xs font-semibold text-gray-600 uppercase tracking-wider w-40">
                      Actions
                    </th>
                  )}
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-100">
                {timesheets.length > 0 ? (
                  timesheets.map((timesheet, index) => (
                    <tr 
                      key={timesheet.id} 
                      className={`
                        h-16 transition-all duration-200 ease-in-out
                        ${index % 2 === 0 ? 'bg-white' : 'bg-gray-50/30'}
                        hover:bg-blue-50/50 hover:shadow-sm hover:scale-[1.001]
                        border-l-4 border-l-transparent hover:border-l-blue-400
                      `}
                    >
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="flex-shrink-0 w-8 h-8 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center">
                            <span className="text-xs font-semibold text-white">
                              {timesheet.employee_id.slice(-2)}
                            </span>
                          </div>
                          <div className="ml-3">
                            <div className="text-sm font-semibold text-gray-900">{timesheet.employee_id}</div>
                            <div className="text-xs text-gray-500">Employee</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">{timesheet.month}</div>
                        <div className="text-xs text-gray-500">
                          {new Date(timesheet.month + '-01').toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-center">
                        <div className="text-sm font-bold text-gray-900">{timesheet.total_hours}</div>
                        <div className="text-xs text-gray-500">hours</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-center">
                        <div className="text-sm font-bold text-green-600">{timesheet.billable_hours}</div>
                        <div className="text-xs text-gray-500">billable</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-center">
                        <div className="text-sm font-bold text-orange-600">{timesheet.overtime_hours}</div>
                        <div className="text-xs text-gray-500">overtime</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center space-x-2">
                          <div className={`
                            w-2 h-2 rounded-full flex-shrink-0
                            ${timesheet.status === 'approved' ? 'bg-green-400' : ''}
                            ${timesheet.status === 'submitted' ? 'bg-blue-400' : ''}
                            ${timesheet.status === 'draft' ? 'bg-gray-400' : ''}
                            ${timesheet.status === 'rejected' || timesheet.status === 'pushback' ? 'bg-red-400' : ''}
                          `} />
                          <div className="flex items-center">
                            {getStatusIcon(timesheet.status)}
                            <span className={`
                              ml-1 px-2 py-1 text-xs font-medium rounded-full
                              ${timesheet.status === 'approved' ? 'bg-green-100 text-green-800' : ''}
                              ${timesheet.status === 'submitted' ? 'bg-blue-100 text-blue-800' : ''}
                              ${timesheet.status === 'draft' ? 'bg-gray-100 text-gray-800' : ''}
                              ${timesheet.status === 'rejected' || timesheet.status === 'pushback' ? 'bg-red-100 text-red-800' : ''}
                            `}>
                              {timesheet.status.charAt(0).toUpperCase() + timesheet.status.slice(1)}
                            </span>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">
                          {timesheet.submitted_at
                            ? new Date(timesheet.submitted_at).toLocaleDateString('en-US', { 
                                month: 'short', 
                                day: 'numeric',
                                year: 'numeric'
                              })
                            : 'Not submitted'}
                        </div>
                        <div className="text-xs text-gray-500">
                          {timesheet.submitted_at ? 'Submitted' : 'Draft status'}
                        </div>
                      </td>
                      {(canEdit || canApprove) && (
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center justify-center space-x-2">
                            {canEdit && timesheet.employee_id === user?.username && (
                              <ActionButton
                                action="edit"
                                onClick={() => navigate(`/timesheets/edit/${timesheet.id}`)}
                                size="sm"
                              />
                            )}
                            {canApprove && timesheet.status === 'submitted' && (
                              <div className="flex items-center space-x-2">
                                <ActionButton
                                  action="approve"
                                  onClick={() => handleApprove(timesheet.id)}
                                  size="sm"
                                />
                                <ActionButton
                                  action="reject"
                                  label="Pushback"
                                  onClick={() => handlePushback(timesheet.id)}
                                  size="sm"
                                />
                              </div>
                            )}
                            {timesheet.file_path && (
                              <ActionButton
                                action="download"
                                onClick={() => {/* Add download logic */}}
                                size="sm"
                              />
                            )}
                          </div>
                        </td>
                      )}
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={canEdit || canApprove ? 8 : 7} className="px-6 py-12 text-center">
                      <div className="flex flex-col items-center justify-center space-y-3">
                        <Clock className="w-12 h-12 text-gray-300" />
                        <div className="text-sm font-medium text-gray-500">No timesheets found</div>
                        <div className="text-xs text-gray-400">Try adjusting your filters or create a new timesheet</div>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Mobile and tablet card view */}
        <div className="xl:hidden">
          {timesheets.length > 0 ? (
            <div className="divide-y divide-gray-200">
              {timesheets.map((timesheet) => (
                <div key={timesheet.id} className="p-4 space-y-3">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h4 className="text-sm font-medium text-gray-900">
                        {timesheet.employee_id}
                      </h4>
                      <p className="text-sm text-gray-600 mt-1">{timesheet.month}</p>
                    </div>
                    <div className="flex items-center ml-2">
                      {getStatusIcon(timesheet.status)}
                      <span className={`status-badge ${getStatusColor(timesheet.status)} ml-1`}>
                        {timesheet.status}
                      </span>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div>
                      <span className="text-gray-600">Total Hours:</span>
                      <div className="font-medium">{timesheet.total_hours}h</div>
                    </div>
                    <div>
                      <span className="text-gray-600">Billable Hours:</span>
                      <div className="font-medium">{timesheet.billable_hours}h</div>
                    </div>
                    <div>
                      <span className="text-gray-600">Overtime:</span>
                      <div className="font-medium">{timesheet.overtime_hours}h</div>
                    </div>
                    <div>
                      <span className="text-gray-600">Submitted:</span>
                      <div className="font-medium">
                        {timesheet.submitted_at
                          ? new Date(timesheet.submitted_at).toLocaleDateString()
                          : 'Not submitted'}
                      </div>
                    </div>
                  </div>

                  {(canEdit || canApprove) && (
                    <div className="flex flex-col space-y-2 pt-2">
                      {canEdit && timesheet.employee_id === user?.username && (
                        <ActionButton
                          action="edit"
                          label="Edit Timesheet"
                          onClick={() => navigate(`/timesheets/edit/${timesheet.id}`)}
                          size="sm"
                          fullWidth={true}
                        />
                      )}
                      {canApprove && timesheet.status === 'submitted' && (
                        <div className="flex space-x-2">
                          <ActionButton
                            action="approve"
                            onClick={() => handleApprove(timesheet.id)}
                            size="sm"
                            fullWidth={true}
                          />
                          <ActionButton
                            action="reject"
                            label="Pushback"
                            onClick={() => handlePushback(timesheet.id)}
                            size="sm"
                            fullWidth={true}
                          />
                        </div>
                      )}
                      {timesheet.file_path && (
                        <ActionButton
                          action="download"
                          label="Download File"
                          onClick={() => {/* Add download logic */}}
                          size="sm"
                          fullWidth={true}
                        />
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="p-4 text-center text-gray-500">
              No timesheets found
            </div>
          )}
        </div>
      </Card>
    </div>
  );
};

export default TimesheetList;
