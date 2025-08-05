import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, FileText, AlertTriangle, CheckCircle, Clock, Filter, Shield } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import PageHeader from '../Common/PageHeader';
import Card from '../Common/Card';
import StatCard from '../Common/StatCard';
import ActionButton from '../Common/ActionButton';

interface ComplianceDocument {
  id: number;
  document_type: 'NDA' | 'MSA' | 'SOW' | 'Contract' | 'Policy';
  document_name: string;
  version: string;
  client_name: string;
  employee_id: string;
  employee_name: string;
  file_url: string;
  expiration_date: string;
  status: 'active' | 'expired' | 'expiring_soon' | 'pending_renewal';
  created_at: string;
  updated_at: string;
  last_edited_by: string;
  notes: string;
}

const ComplianceList: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [documents, setDocuments] = useState<ComplianceDocument[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [documentTypeFilter, setDocumentTypeFilter] = useState<string>('all');

  const canEdit = user?.role === 'hr' || user?.role === 'ceo' || user?.role === 'admin';
  const canView = true; // All roles can view compliance documents

  useEffect(() => {
    fetchDocuments();
  }, []);

  const fetchDocuments = async () => {
    try {
      setLoading(true);
      
      const mockDocuments: ComplianceDocument[] = [
        {
          id: 1,
          document_type: 'NDA',
          document_name: 'Non-Disclosure Agreement - TechCorp',
          version: '2.1',
          client_name: 'TechCorp Solutions',
          employee_id: 'EMP001',
          employee_name: 'John Doe',
          file_url: '/documents/nda-techcorp-v2.1.pdf',
          expiration_date: '2024-08-15',
          status: 'expiring_soon',
          created_at: '2024-01-15T10:00:00Z',
          updated_at: '2024-01-20T14:30:00Z',
          last_edited_by: 'hr@tekgence.com',
          notes: 'Standard NDA template with confidentiality clauses'
        },
        {
          id: 2,
          document_type: 'MSA',
          document_name: 'Master Service Agreement - GlobalTech',
          version: '1.0',
          client_name: 'GlobalTech Inc',
          employee_id: 'EMP002',
          employee_name: 'Jane Smith',
          file_url: '/documents/msa-globaltech-v1.0.pdf',
          expiration_date: '2025-03-20',
          status: 'active',
          created_at: '2024-02-10T09:15:00Z',
          updated_at: '2024-02-10T09:15:00Z',
          last_edited_by: 'ceo@tekgence.com',
          notes: 'Multi-year agreement with renewal options'
        },
        {
          id: 3,
          document_type: 'SOW',
          document_name: 'Statement of Work - DataSystems Q1',
          version: '3.2',
          client_name: 'DataSystems Corp',
          employee_id: 'EMP003',
          employee_name: 'Mike Johnson',
          file_url: '/documents/sow-datasystems-q1-v3.2.pdf',
          expiration_date: '2024-07-30',
          status: 'expired',
          created_at: '2024-01-05T11:30:00Z',
          updated_at: '2024-01-25T16:45:00Z',
          last_edited_by: 'hr@tekgence.com',
          notes: 'Quarterly SOW requiring renewal for Q2'
        },
        {
          id: 4,
          document_type: 'Contract',
          document_name: 'Employment Contract - Sarah Wilson',
          version: '1.0',
          client_name: 'Internal',
          employee_id: 'EMP004',
          employee_name: 'Sarah Wilson',
          file_url: '/documents/contract-sarah-wilson.pdf',
          expiration_date: '2025-12-31',
          status: 'active',
          created_at: '2024-03-01T08:00:00Z',
          updated_at: '2024-03-01T08:00:00Z',
          last_edited_by: 'hr@tekgence.com',
          notes: 'Standard employment contract with benefits package'
        }
      ];

      setDocuments(mockDocuments);
    } catch (error) {
      console.error('Failed to fetch compliance documents:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredDocuments = documents.filter(doc => {
    const matchesSearch = doc.document_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         doc.client_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         doc.employee_name.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || doc.status === statusFilter;
    const matchesType = documentTypeFilter === 'all' || doc.document_type === documentTypeFilter;
    
    return matchesSearch && matchesStatus && matchesType;
  });

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'active':
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'expiring_soon':
        return <AlertTriangle className="w-4 h-4 text-yellow-500" />;
      case 'expired':
        return <AlertTriangle className="w-4 h-4 text-red-500" />;
      case 'pending_renewal':
        return <Clock className="w-4 h-4 text-blue-500" />;
      default:
        return <FileText className="w-4 h-4 text-gray-500" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'text-green-600 bg-green-50';
      case 'expiring_soon':
        return 'text-yellow-600 bg-yellow-50';
      case 'expired':
        return 'text-red-600 bg-red-50';
      case 'pending_renewal':
        return 'text-blue-600 bg-blue-50';
      default:
        return 'text-gray-600 bg-gray-50';
    }
  };

  const getDaysUntilExpiration = (expirationDate: string) => {
    const today = new Date();
    const expiry = new Date(expirationDate);
    const diffTime = expiry.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const getExpirationAlert = (doc: ComplianceDocument) => {
    const daysUntilExpiration = getDaysUntilExpiration(doc.expiration_date);
    
    if (daysUntilExpiration < 0) {
      return `Expired ${Math.abs(daysUntilExpiration)} days ago`;
    } else if (daysUntilExpiration <= 30) {
      return `Expires in ${daysUntilExpiration} days`;
    }
    return null;
  };

  const totalDocuments = documents.length;
  const activeDocuments = documents.filter(doc => doc.status === 'active').length;
  const expiringSoon = documents.filter(doc => doc.status === 'expiring_soon').length;
  const expiredDocuments = documents.filter(doc => doc.status === 'expired').length;

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-lg text-gray-600">Loading compliance documents...</div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <PageHeader
        title="Compliance Management"
        subtitle="Manage NDAs, MSAs, SOWs, and other compliance documents with version control"
        icon={Shield}
        actions={
          canEdit ? (
            <ActionButton
              action="add"
              label="New Document"
              onClick={() => navigate('/compliance/new')}
              size="md"
            />
          ) : undefined
        }
        breadcrumbs={[
          { label: "Dashboard", href: "/dashboard" },
          { label: "Compliance", href: "/compliance" }
        ]}
      />

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Total Documents"
          value={totalDocuments.toString()}
          icon={FileText}
          color="blue"
        />
        <StatCard
          title="Active"
          value={activeDocuments.toString()}
          icon={CheckCircle}
          color="green"
        />
        <StatCard
          title="Expiring Soon"
          value={expiringSoon.toString()}
          icon={AlertTriangle}
          color="yellow"
        />
        <StatCard
          title="Expired"
          value={expiredDocuments.toString()}
          icon={AlertTriangle}
          color="red"
        />
      </div>

      <Card
        title="Filter Documents"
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
                  <td className="form-label w-full sm:w-1/4">Search:</td>
                  <td className="form-input-cell">
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                      <input
                        type="text"
                        className="form-input pl-10 w-full"
                        placeholder="Search by document name, client, or employee..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                      />
                    </div>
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
                      <option value="all">All Statuses</option>
                      <option value="active">Active</option>
                      <option value="expiring_soon">Expiring Soon</option>
                      <option value="expired">Expired</option>
                      <option value="pending_renewal">Pending Renewal</option>
                    </select>
                  </td>
                </tr>
                <tr>
                  <td className="form-label">Document Type:</td>
                  <td className="form-input-cell">
                    <select
                      className="form-select w-full"
                      value={documentTypeFilter}
                      onChange={(e) => setDocumentTypeFilter(e.target.value)}
                    >
                      <option value="all">All Types</option>
                      <option value="NDA">NDA</option>
                      <option value="MSA">MSA</option>
                      <option value="SOW">SOW</option>
                      <option value="Contract">Contract</option>
                      <option value="Policy">Policy</option>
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
                className="form-input pl-10 w-full"
                placeholder="Search by document name, client, or employee..."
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
              <option value="all">All Statuses</option>
              <option value="active">Active</option>
              <option value="expiring_soon">Expiring Soon</option>
              <option value="expired">Expired</option>
              <option value="pending_renewal">Pending Renewal</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Document Type</label>
            <select
              className="form-select w-full"
              value={documentTypeFilter}
              onChange={(e) => setDocumentTypeFilter(e.target.value)}
            >
              <option value="all">All Types</option>
              <option value="NDA">NDA</option>
              <option value="MSA">MSA</option>
              <option value="SOW">SOW</option>
              <option value="Contract">Contract</option>
              <option value="Policy">Policy</option>
            </select>
          </div>
        </div>
      </Card>

      <Card
        title="Compliance Documents"
        subtitle={`${filteredDocuments.length} document${filteredDocuments.length !== 1 ? 's' : ''} found`}
        icon={FileText}
        variant="default"
        size="md"
      >

        {/* Desktop table view */}
        <div className="hidden xl:block responsive-table overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Document
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Type
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Client/Employee
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Version
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Expiration
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredDocuments.map((doc) => {
                const expirationAlert = getExpirationAlert(doc);
                const initials = doc.employee_name?.split(' ').map(n => n.charAt(0)).join('').toUpperCase() || doc.employee_id?.slice(-2) || 'DC';
                return (
                  <tr key={doc.id} className="h-16 hover:bg-gray-50 transition-colors duration-150">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center text-white font-semibold text-sm">
                          <FileText className="w-5 h-5" />
                        </div>
                        <div className="ml-3">
                          <div className="text-sm font-semibold text-gray-900">
                            {doc.document_name}
                          </div>
                          {doc.notes && (
                            <div className="text-xs text-gray-500 truncate max-w-xs">
                              {doc.notes}
                            </div>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                        {doc.document_type}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-gray-500 to-gray-600 flex items-center justify-center text-white font-semibold text-xs">
                          {initials}
                        </div>
                        <div className="ml-3">
                          <div className="text-sm font-semibold text-gray-900">{doc.client_name}</div>
                          <div className="text-xs text-gray-500">
                            {doc.employee_name} ({doc.employee_id})
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 font-medium">
                      v{doc.version}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900 font-medium">
                        {new Date(doc.expiration_date).toLocaleDateString()}
                      </div>
                      {expirationAlert && (
                        <div className="text-xs text-red-600 font-medium">
                          {expirationAlert}
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className={`w-2 h-2 rounded-full mr-2 ${
                          doc.status === 'active' ? 'bg-green-500' :
                          doc.status === 'expiring_soon' ? 'bg-yellow-500' :
                          doc.status === 'expired' ? 'bg-red-500' :
                          'bg-gray-500'
                        }`}></div>
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(doc.status)}`}>
                          {getStatusIcon(doc.status)}
                          <span className="ml-1 capitalize">{doc.status.replace('_', ' ')}</span>
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex space-x-2">
                        {canView && (
                          <ActionButton
                            action="view"
                            onClick={() => navigate(`/compliance/view/${doc.id}`)}
                            size="sm"
                          />
                        )}
                        {canEdit && (
                          <ActionButton
                            action="edit"
                            onClick={() => navigate(`/compliance/edit/${doc.id}`)}
                            size="sm"
                          />
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Mobile and tablet card view */}
        <div className="xl:hidden">
          {filteredDocuments.length > 0 ? (
            <div className="divide-y divide-gray-200">
              {filteredDocuments.map((doc) => {
                const expirationAlert = getExpirationAlert(doc);
                return (
                  <div key={doc.id} className="p-4 space-y-3">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center mb-1">
                          <FileText className="w-4 h-4 text-gray-400 mr-2" />
                          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                            {doc.document_type}
                          </span>
                        </div>
                        <h4 className="text-sm font-medium text-gray-900">
                          {doc.document_name}
                        </h4>
                        {doc.notes && (
                          <p className="text-xs text-gray-500 mt-1 line-clamp-2">
                            {doc.notes}
                          </p>
                        )}
                      </div>
                      <div className="flex items-center ml-2">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${getStatusColor(doc.status)}`}>
                          {getStatusIcon(doc.status)}
                          <span className="ml-1 capitalize">{doc.status.replace('_', ' ')}</span>
                        </span>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-3 text-sm">
                      <div>
                        <span className="text-gray-600">Client:</span>
                        <div className="font-medium">{doc.client_name}</div>
                      </div>
                      <div>
                        <span className="text-gray-600">Version:</span>
                        <div className="font-medium">v{doc.version}</div>
                      </div>
                      <div>
                        <span className="text-gray-600">Employee:</span>
                        <div className="font-medium">{doc.employee_name}</div>
                        <div className="text-xs text-gray-500">({doc.employee_id})</div>
                      </div>
                      <div>
                        <span className="text-gray-600">Expiration:</span>
                        <div className="font-medium">
                          {new Date(doc.expiration_date).toLocaleDateString()}
                        </div>
                        {expirationAlert && (
                          <div className="text-xs text-red-600 font-medium">
                            {expirationAlert}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-col space-y-2 pt-2">
                      {canView && (
                        <ActionButton
                          action="view"
                          label="View Document"
                          onClick={() => navigate(`/compliance/view/${doc.id}`)}
                          size="sm"
                          fullWidth={true}
                        />
                      )}
                      {canEdit && (
                        <ActionButton
                          action="edit"
                          label="Edit Document"
                          onClick={() => navigate(`/compliance/edit/${doc.id}`)}
                          size="sm"
                          fullWidth={true}
                        />
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-12">
              <FileText className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">No documents found</h3>
              <p className="mt-1 text-sm text-gray-500">
                {searchTerm || statusFilter !== 'all' || documentTypeFilter !== 'all'
                  ? 'Try adjusting your search criteria.'
                  : 'Get started by creating a new compliance document.'}
              </p>
              {canEdit && !searchTerm && statusFilter === 'all' && documentTypeFilter === 'all' && (
                <div className="mt-6">
                  <ActionButton
                    action="add"
                    label="New Document"
                    onClick={() => navigate('/compliance/new')}
                    size="md"
                    className="mx-auto"
                  />
                </div>
              )}
            </div>
          )}
        </div>
      </Card>
    </div>
  );
};

export default ComplianceList;
