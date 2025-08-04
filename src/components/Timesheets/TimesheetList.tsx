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
        setTimesheets(data);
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
      setTimesheets(data);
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
        setTimesheets(data);
      } catch (error) {
        console.error('Failed to pushback timesheet:', error);
      }
    }
  };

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
            <ActionButton
              action="add"
              label="New Timesheet"
              onClick={() => navigate('/timesheets/new')}
              size="md"
            />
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
        <div className="hidden xl:block responsive-table overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Employee
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Month
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Total Hours
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Billable Hours
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Overtime
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Submitted
                </th>
                {(canEdit || canApprove) && (
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                )}
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {timesheets.length > 0 ? (
                timesheets.map((timesheet) => (
                  <tr key={timesheet.id} className="hover:bg-gray-50">
                    <td className="px-3 py-3 text-sm font-medium text-gray-900 table-row">
                      {timesheet.employee_id}
                    </td>
                    <td className="px-3 py-3 text-sm text-gray-900 table-row">{timesheet.month}</td>
                    <td className="px-3 py-3 text-sm text-gray-900 table-row">{timesheet.total_hours}h</td>
                    <td className="px-3 py-3 text-sm text-gray-900 table-row">{timesheet.billable_hours}h</td>
                    <td className="px-3 py-3 text-sm text-gray-900 table-row">{timesheet.overtime_hours}h</td>
                    <td className="px-3 py-3 table-row">
                      <div className="flex items-center">
                        {getStatusIcon(timesheet.status)}
                        <span className={`status-badge ${getStatusColor(timesheet.status)} ml-2`}>
                          {timesheet.status}
                        </span>
                      </div>
                    </td>
                    <td className="px-3 py-3 text-sm text-gray-500 table-row">
                      {timesheet.submitted_at
                        ? new Date(timesheet.submitted_at).toLocaleDateString()
                        : 'Not submitted'}
                    </td>
                    {(canEdit || canApprove) && (
                      <td className="px-3 py-3 table-row">
                        <div className="flex space-x-2">
                          {canEdit && timesheet.employee_id === user?.username && (
                            <ActionButton
                              action="edit"
                              onClick={() => navigate(`/timesheets/edit/${timesheet.id}`)}
                              size="sm"
                            />
                          )}
                          {canApprove && timesheet.status === 'submitted' && (
                            <>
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
                            </>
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
                  <td colSpan={canEdit || canApprove ? 8 : 7} className="px-4 py-8 text-center text-gray-500">
                    No timesheets found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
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
