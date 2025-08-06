import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { DollarSign, TrendingUp, AlertTriangle, CheckCircle } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import ActionButton from '../Common/ActionButton';

interface FinancialRecord {
  id: number;
  employee_id: string;
  employee_name: string;
  contract_id: number;
  pay_rate: number;
  bill_rate: number;
  employment_type: 'W2' | '1099' | 'Corp-to-Corp';
  base_overhead: number;
  additional_overhead: number;
  total_overhead: number;
  margin: number;
  margin_percentage: number;
  total_billable_hours: number;
  incentive_percentage: number;
  total_incentive: number;
  status: 'active' | 'under_margin' | 'approved' | 'flagged';
  created_at: string;
  updated_at: string;
  last_edited_by: string;
}

const FinancialsList: React.FC = () => {
  const navigate = useNavigate();
  const [financialRecords, setFinancialRecords] = useState<FinancialRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [employeeFilter, setEmployeeFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [marginFilter, setMarginFilter] = useState('');
  const { user } = useAuth();

  const canEdit = user?.role === 'accounts' || user?.role === 'ceo' || user?.role === 'spoc' || user?.role === 'admin';
  const canView = user?.role === 'admin' || user?.role === 'accounts' || user?.role === 'ceo' || user?.role === 'spoc';

  useEffect(() => {
    if (!canView) return;

    const fetchFinancialRecords = async () => {
      try {
        setLoading(true);
        
        const mockData: FinancialRecord[] = [
          {
            id: 1,
            employee_id: 'EMP001',
            employee_name: 'John Doe',
            contract_id: 1001,
            pay_rate: 80,
            bill_rate: 120,
            employment_type: 'W2',
            base_overhead: 12, // 15% of pay_rate for W2
            additional_overhead: 5,
            total_overhead: 17,
            margin: 23, // bill_rate - (pay_rate + total_overhead)
            margin_percentage: 19.17, // (margin / bill_rate) * 100
            total_billable_hours: 160,
            incentive_percentage: 10,
            total_incentive: 368, // total_billable_hours * margin * (incentive_percentage / 100)
            status: 'under_margin',
            created_at: '2024-01-15T10:00:00Z',
            updated_at: '2024-01-20T14:30:00Z',
            last_edited_by: 'accounts@tekgence.com'
          },
          {
            id: 2,
            employee_id: 'EMP002',
            employee_name: 'Jane Smith',
            contract_id: 1002,
            pay_rate: 75,
            bill_rate: 130,
            employment_type: '1099',
            base_overhead: 0, // No base overhead for 1099
            additional_overhead: 8,
            total_overhead: 8,
            margin: 47, // bill_rate - (pay_rate + total_overhead)
            margin_percentage: 36.15, // (margin / bill_rate) * 100
            total_billable_hours: 170,
            incentive_percentage: 12,
            total_incentive: 959.6, // total_billable_hours * margin * (incentive_percentage / 100)
            status: 'approved',
            created_at: '2024-01-10T09:00:00Z',
            updated_at: '2024-01-18T16:45:00Z',
            last_edited_by: 'ceo@tekgence.com'
          },
          {
            id: 3,
            employee_id: 'EMP003',
            employee_name: 'Mike Johnson',
            contract_id: 1003,
            pay_rate: 90,
            bill_rate: 140,
            employment_type: 'Corp-to-Corp',
            base_overhead: 0, // No base overhead for Corp-to-Corp
            additional_overhead: 10,
            total_overhead: 10,
            margin: 40, // bill_rate - (pay_rate + total_overhead)
            margin_percentage: 28.57, // (margin / bill_rate) * 100
            total_billable_hours: 150,
            incentive_percentage: 15,
            total_incentive: 900, // total_billable_hours * margin * (incentive_percentage / 100)
            status: 'active',
            created_at: '2024-01-05T11:00:00Z',
            updated_at: '2024-01-15T12:00:00Z',
            last_edited_by: 'spoc@tekgence.com'
          }
        ];

        let filteredData = mockData;
        
        if (employeeFilter) {
          filteredData = filteredData.filter(record => 
            record.employee_name.toLowerCase().includes(employeeFilter.toLowerCase()) ||
            record.employee_id.toLowerCase().includes(employeeFilter.toLowerCase())
          );
        }
        
        if (statusFilter) {
          filteredData = filteredData.filter(record => record.status === statusFilter);
        }

        if (marginFilter) {
          if (marginFilter === 'under_20') {
            filteredData = filteredData.filter(record => record.margin_percentage < 20);
          } else if (marginFilter === 'over_25') {
            filteredData = filteredData.filter(record => record.margin_percentage >= 25);
          }
        }

        setFinancialRecords(filteredData);
      } catch (error) {
        console.error('Failed to fetch financial records:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchFinancialRecords();
  }, [employeeFilter, statusFilter, marginFilter, canView]);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'approved':
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'under_margin':
        return <AlertTriangle className="w-4 h-4 text-red-500" />;
      case 'flagged':
        return <AlertTriangle className="w-4 h-4 text-yellow-500" />;
      case 'active':
        return <TrendingUp className="w-4 h-4 text-blue-500" />;
      default:
        return <DollarSign className="w-4 h-4 text-gray-500" />;
    }
  };

  const getMarginColor = (marginPercentage: number) => {
    if (marginPercentage < 20) return 'text-red-600';
    if (marginPercentage >= 25) return 'text-green-600';
    return 'text-yellow-600';
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'approved':
        return 'status-approved';
      case 'under_margin':
        return 'status-rejected';
      case 'flagged':
        return 'status-pending';
      case 'active':
        return 'status-approved';
      default:
        return 'status-pending';
    }
  };

  if (!canView) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-lg text-red-600">You do not have permission to access Financials</div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-lg text-gray-600">Loading financial records...</div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-4 sm:space-y-0">
        <h1 className="text-xl sm:text-2xl font-bold text-gray-900">Financials Management</h1>
        {canEdit && (
          <ActionButton
            action="add"
            label="New Financial Record"
            onClick={() => navigate('/financials/new')}
            size="md"
          />
        )}
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-blue-50 p-3 sm:p-4 rounded-xl">
          <div className="flex items-center">
            <DollarSign className="w-4 h-4 sm:w-5 sm:h-5 text-blue-500 mr-2" />
            <div>
              <div className="text-lg sm:text-2xl font-bold text-blue-600">
                {financialRecords.length}
              </div>
              <div className="text-xs sm:text-sm text-blue-600">Total Records</div>
            </div>
          </div>
        </div>
        <div className="bg-green-50 p-3 sm:p-4 rounded-xl">
          <div className="flex items-center">
            <TrendingUp className="w-4 h-4 sm:w-5 sm:h-5 text-green-500 mr-2" />
            <div>
              <div className="text-lg sm:text-2xl font-bold text-green-600">
                {financialRecords.filter(r => r.margin_percentage >= 25).length}
              </div>
              <div className="text-xs sm:text-sm text-green-600">High Margin (≥25%)</div>
            </div>
          </div>
        </div>
        <div className="bg-red-50 p-3 sm:p-4 rounded-xl">
          <div className="flex items-center">
            <AlertTriangle className="w-4 h-4 sm:w-5 sm:h-5 text-red-500 mr-2" />
            <div>
              <div className="text-lg sm:text-2xl font-bold text-red-600">
                {financialRecords.filter(r => r.margin_percentage < 20).length}
              </div>
              <div className="text-xs sm:text-sm text-red-600">Under Margin (&lt;20%)</div>
            </div>
          </div>
        </div>
        <div className="bg-yellow-50 p-3 sm:p-4 rounded-xl">
          <div className="flex items-center">
            <DollarSign className="w-4 h-4 sm:w-5 sm:h-5 text-yellow-500 mr-2" />
            <div>
              <div className="text-lg sm:text-2xl font-bold text-yellow-600">
                ${financialRecords.reduce((sum, r) => sum + r.total_incentive, 0).toFixed(0)}
              </div>
              <div className="text-xs sm:text-sm text-yellow-600">Total Incentives</div>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl shadow p-4 sm:p-6">
        <h3 className="text-base sm:text-lg font-medium text-gray-900 mb-4">Filters</h3>
        
        {/* Desktop filter layout */}
        <div className="hidden lg:block">
          <div className="bg-gradient-to-br from-white via-gray-50 to-white p-4 rounded-xl shadow-lg border border-gray-100 table-form">
            <table>
              <tbody>
                <tr>
                  <td className="form-label w-full sm:w-1/4">Employee Filter:</td>
                  <td className="form-input-cell">
                    <input
                      type="text"
                      className="form-input w-full"
                      placeholder="Filter by employee name or ID"
                      value={employeeFilter}
                      onChange={(e) => setEmployeeFilter(e.target.value)}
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
                      <option value="approved">Approved</option>
                      <option value="under_margin">Under Margin</option>
                      <option value="flagged">Flagged</option>
                    </select>
                  </td>
                </tr>
                <tr>
                  <td className="form-label">Margin Filter:</td>
                  <td className="form-input-cell">
                    <select
                      className="form-select w-full"
                      value={marginFilter}
                      onChange={(e) => setMarginFilter(e.target.value)}
                    >
                      <option value="">All Margins</option>
                      <option value="under_20">Under 20%</option>
                      <option value="over_25">25% and Above</option>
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
              placeholder="Filter by employee name or ID"
              value={employeeFilter}
              onChange={(e) => setEmployeeFilter(e.target.value)}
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
              <option value="approved">Approved</option>
              <option value="under_margin">Under Margin</option>
              <option value="flagged">Flagged</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Margin Filter</label>
            <select
              className="form-select w-full"
              value={marginFilter}
              onChange={(e) => setMarginFilter(e.target.value)}
            >
              <option value="">All Margins</option>
              <option value="under_20">Under 20%</option>
              <option value="over_25">25% and Above</option>
            </select>
          </div>
        </div>
      </div>

      {/* Financial Records List */}
      <div className="bg-white rounded-xl shadow">
        <div className="px-4 py-3 border-b border-gray-200">
          <h3 className="text-base sm:text-lg font-medium text-gray-900">Financial Records</h3>
        </div>
        
        {/* Desktop table view */}
        <div className="hidden xl:block responsive-table overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Employee
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Contract
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Pay/Bill Rate
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Overhead
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Margin
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Incentive %
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Total Incentive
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
              {financialRecords.length > 0 ? (
                financialRecords.slice(0, 15).map((record) => {
                  const initials = record.employee_name?.split(' ').map(n => n.charAt(0)).join('').toUpperCase() || 'EE';
                  return (
                    <tr key={record.id} className="h-16 hover:bg-gray-50 transition-colors duration-150">
                      <td className="px-4 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-emerald-500 to-green-600 flex items-center justify-center text-white font-semibold text-sm">
                            {initials}
                          </div>
                          <div className="ml-3">
                            <div className="text-sm font-semibold text-gray-900">{record.employee_name}</div>
                            <div className="text-xs text-gray-500">{record.employee_id}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900">
                        <div>
                          <div className="font-medium">#{record.contract_id}</div>
                          <div className="text-xs text-gray-500">{record.employment_type}</div>
                        </div>
                      </td>
                      <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900">
                        <div>
                          <div className="font-medium">${record.pay_rate} / ${record.bill_rate}</div>
                          <div className="text-xs text-gray-500">Pay / Bill</div>
                        </div>
                      </td>
                      <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900">
                        <div>
                          <div className="font-medium">${record.total_overhead}</div>
                          <div className="text-xs text-gray-500">
                            Base: ${record.base_overhead} + Add: ${record.additional_overhead}
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-4 whitespace-nowrap">
                        <div>
                          <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                            record.margin_percentage >= 25 ? 'bg-green-100 text-green-800' :
                            record.margin_percentage >= 20 ? 'bg-yellow-100 text-yellow-800' :
                            'bg-red-100 text-red-800'
                          }`}>
                            ${record.margin} ({record.margin_percentage.toFixed(1)}%)
                          </span>
                          <div className="text-xs text-gray-500 mt-1">
                            {record.margin_percentage < 20 && '⚠️ Under margin'}
                            {record.margin_percentage >= 25 && '✅ Auto-approvable'}
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        {record.incentive_percentage}%
                      </td>
                      <td className="px-4 py-4 whitespace-nowrap">
                        <div>
                          <div className="text-sm font-semibold text-gray-900">
                            ${record.total_incentive.toFixed(0)}
                          </div>
                          <div className="text-xs text-gray-500">
                            {record.total_billable_hours}h × ${record.margin} × {record.incentive_percentage}%
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className={`w-2 h-2 rounded-full mr-2 ${
                            record.status === 'active' ? 'bg-green-500' :
                            record.status === 'approved' ? 'bg-blue-500' :
                            record.status === 'under_margin' ? 'bg-yellow-500' :
                            'bg-red-500'
                          }`}></div>
                          {getStatusIcon(record.status)}
                          <span className={`status-badge ml-2 ${getStatusColor(record.status)}`}>
                            {record.status.replace('_', ' ')}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-4 whitespace-nowrap">
                        <div className="flex space-x-2">
                          {canEdit && (
                            <ActionButton
                              action="edit"
                              onClick={() => navigate(`/financials/edit/${record.id}`)}
                              size="sm"
                            />
                          )}
                          <ActionButton
                            action="view"
                            onClick={() => navigate(`/financials/view/${record.id}`)}
                            size="sm"
                          />
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={9} className="px-6 py-12 text-center">
                    <div className="flex flex-col items-center">
                      <DollarSign className="w-12 h-12 text-gray-400 mb-4" />
                      <h3 className="text-lg font-medium text-gray-900 mb-2">No financial records found</h3>
                      <p className="text-gray-500">Get started by adding a new financial record.</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Mobile and tablet card view */}
        <div className="xl:hidden">
          {financialRecords.length > 0 ? (
            <div className="divide-y divide-gray-200">
              {financialRecords.slice(0, 15).map((record) => (
                <div key={record.id} className="px-3 py-2 space-y-2">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h4 className="text-sm font-medium text-gray-900">
                        {record.employee_name}
                      </h4>
                      <p className="text-sm text-gray-600 mt-1">{record.employee_id}</p>
                      <p className="text-xs text-gray-500">Contract #{record.contract_id} • {record.employment_type}</p>
                    </div>
                    <div className="flex items-center ml-2">
                      {getStatusIcon(record.status)}
                      <span className={`status-badge ml-1 ${getStatusColor(record.status)}`}>
                        {record.status.replace('_', ' ')}
                      </span>
                    </div>
                  </div>
                  
                  <div className="compact-grid text-sm">
                    <div>
                      <span className="text-gray-600">Pay/Bill Rate:</span>
                      <div className="font-medium">${record.pay_rate} / ${record.bill_rate}</div>
                    </div>
                    <div>
                      <span className="text-gray-600">Overhead:</span>
                      <div className="font-medium">${record.total_overhead}</div>
                      <div className="text-xs text-gray-500">
                        Base: ${record.base_overhead} + Add: ${record.additional_overhead}
                      </div>
                    </div>
                    <div>
                      <span className="text-gray-600">Margin:</span>
                      <div className={`font-medium ${getMarginColor(record.margin_percentage)}`}>
                        ${record.margin} ({record.margin_percentage.toFixed(1)}%)
                      </div>
                      <div className="text-xs text-gray-500">
                        {record.margin_percentage < 20 && '⚠️ Under margin'}
                        {record.margin_percentage >= 25 && '✅ Auto-approvable'}
                      </div>
                    </div>
                    <div>
                      <span className="text-gray-600">Incentive:</span>
                      <div className="font-medium">{record.incentive_percentage}%</div>
                      <div className="font-medium text-green-600">
                        ${record.total_incentive.toFixed(0)}
                      </div>
                    </div>
                  </div>

                  <div className="text-xs text-gray-500 pt-1">
                    Calculation: {record.total_billable_hours}h × ${record.margin} × {record.incentive_percentage}%
                  </div>

                  <div className="flex flex-col space-y-2 pt-2">
                    {canEdit && (
                      <ActionButton
                        action="edit"
                        label="Edit Financial Record"
                        onClick={() => navigate(`/financials/edit/${record.id}`)}
                        size="sm"
                        fullWidth={true}
                      />
                    )}
                    <ActionButton
                      action="view"
                      label="View Details"
                      onClick={() => navigate(`/financials/view/${record.id}`)}
                      size="sm"
                      fullWidth={true}
                    />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="px-3 py-6 text-center text-gray-500">
              No financial records found
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default FinancialsList;
