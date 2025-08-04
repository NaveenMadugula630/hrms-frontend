import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Save, Upload, FileText, AlertTriangle, CheckCircle, Calendar } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

interface ComplianceDocument {
  id?: number;
  document_type: 'NDA' | 'MSA' | 'SOW' | 'Contract' | 'Policy';
  document_name: string;
  version: string;
  client_name: string;
  employee_id: string;
  employee_name: string;
  file_url: string;
  expiration_date: string;
  status: 'active' | 'expired' | 'expiring_soon' | 'pending_renewal';
  notes: string;
  created_at?: string;
  updated_at?: string;
  last_edited_by?: string;
}

const ComplianceForm: React.FC = () => {
  const navigate = useNavigate();
  const { complianceId } = useParams();
  const { canEditModule } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const isEditing = !!complianceId && complianceId !== 'new';
  const isViewing = window.location.pathname.includes('/view/');

  const canEdit = canEditModule('compliance');

  const [formData, setFormData] = useState<ComplianceDocument>({
    document_type: 'NDA',
    document_name: '',
    version: '1.0',
    client_name: '',
    employee_id: '',
    employee_name: '',
    file_url: '',
    expiration_date: '',
    status: 'active',
    notes: ''
  });

  useEffect(() => {
    if (isEditing) {
      fetchDocument();
    }
  }, [complianceId, isEditing]);

  const fetchDocument = async () => {
    try {
      setLoading(true);
      
      const mockDocument: ComplianceDocument = {
        id: parseInt(complianceId!),
        document_type: 'NDA',
        document_name: 'Non-Disclosure Agreement - TechCorp',
        version: '2.1',
        client_name: 'TechCorp Solutions',
        employee_id: 'EMP001',
        employee_name: 'John Doe',
        file_url: '/documents/nda-techcorp-v2.1.pdf',
        expiration_date: '2024-08-15',
        status: 'expiring_soon',
        notes: 'Standard NDA template with confidentiality clauses',
        created_at: '2024-01-15T10:00:00Z',
        updated_at: '2024-01-20T14:30:00Z',
        last_edited_by: 'hr@tekgence.com'
      };

      setFormData(mockDocument);
    } catch (error) {
      console.error('Failed to fetch compliance document:', error);
      setError('Failed to load compliance document');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (field: keyof ComplianceDocument, value: any) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      console.log('Selected file:', file.name);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!canEdit && !isViewing) {
      setError('You do not have permission to edit compliance documents');
      return;
    }

    try {
      setLoading(true);
      setError('');
      setSuccess('');

      console.log('Submitting compliance document:', formData);
      if (selectedFile) {
        console.log('Uploading file:', selectedFile.name);
      }
      
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setSuccess(isEditing ? 'Compliance document updated successfully!' : 'Compliance document created successfully!');
      
      setTimeout(() => {
        navigate('/compliance');
      }, 2000);
      
    } catch (error) {
      console.error('Failed to save compliance document:', error);
      setError('Failed to save compliance document');
    } finally {
      setLoading(false);
    }
  };

  const getDaysUntilExpiration = () => {
    if (!formData.expiration_date) return null;
    
    const today = new Date();
    const expiry = new Date(formData.expiration_date);
    const diffTime = expiry.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const getExpirationStatus = () => {
    const daysUntilExpiration = getDaysUntilExpiration();
    
    if (daysUntilExpiration === null) return null;
    
    if (daysUntilExpiration < 0) {
      return {
        icon: <AlertTriangle className="w-5 h-5 text-red-500" />,
        text: `Expired ${Math.abs(daysUntilExpiration)} days ago`,
        color: 'text-red-600 bg-red-50'
      };
    } else if (daysUntilExpiration <= 30) {
      return {
        icon: <AlertTriangle className="w-5 h-5 text-yellow-500" />,
        text: `Expires in ${daysUntilExpiration} days - Renewal Required`,
        color: 'text-yellow-600 bg-yellow-50'
      };
    } else {
      return {
        icon: <CheckCircle className="w-5 h-5 text-green-500" />,
        text: `Valid for ${daysUntilExpiration} more days`,
        color: 'text-green-600 bg-green-50'
      };
    }
  };

  if (loading && isEditing) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-sm text-gray-600">Loading compliance document...</div>
      </div>
    );
  }

  const expirationStatus = getExpirationStatus();

  return (
    <div className="space-y-4 compliance-form">
      <div className="flex items-center space-x-4">
        <button
          onClick={() => navigate('/compliance')}
          className="flex items-center text-gray-600 hover:text-gray-900"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Compliance List
        </button>
        <h1 className="text-xl font-bold text-gray-900">
          {isViewing ? 'View' : isEditing ? 'Edit' : 'New'} Compliance Document
        </h1>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
          {error}
        </div>
      )}

      {success && (
        <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded">
          {success}
        </div>
      )}

      {/* Expiration Status Alert */}
      {expirationStatus && (
        <div className={`p-4 rounded-xl border ${expirationStatus.color}`}>
          <div className="flex items-center">
            {expirationStatus.icon}
            <span className="ml-2 font-medium">{expirationStatus.text}</span>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Document Information */}
        <div className="table-form">
          <div className="px-4 py-3 border-b border-gray-200">
            <h3 className="text-base font-medium text-gray-900">Document Information</h3>
          </div>

          <table>
            <tbody>
              <tr>
                <td className="form-label">Document Type: *</td>
                <td className="form-input-cell">
                  <select
                    className="form-select"
                    value={formData.document_type}
                    onChange={(e) => handleInputChange('document_type', e.target.value as ComplianceDocument['document_type'])}
                    required
                    disabled={!canEdit || isViewing}
                  >
                    <option value="NDA">NDA (Non-Disclosure Agreement)</option>
                    <option value="MSA">MSA (Master Service Agreement)</option>
                    <option value="SOW">SOW (Statement of Work)</option>
                    <option value="Contract">Contract</option>
                    <option value="Policy">Policy</option>
                  </select>
                </td>
              </tr>
              <tr>
                <td className="form-label">Document Name: *</td>
                <td className="form-input-cell">
                  <input
                    type="text"
                    className="form-input"
                    value={formData.document_name}
                    onChange={(e) => handleInputChange('document_name', e.target.value)}
                    placeholder="Enter document name"
                    required
                    disabled={!canEdit || isViewing}
                  />
                </td>
              </tr>
              <tr>
                <td className="form-label">Version: *</td>
                <td className="form-input-cell">
                  <input
                    type="text"
                    className="form-input"
                    value={formData.version}
                    onChange={(e) => handleInputChange('version', e.target.value)}
                    placeholder="e.g., 1.0, 2.1"
                    required
                    disabled={!canEdit || isViewing}
                  />
                </td>
              </tr>
              <tr>
                <td className="form-label">Status:</td>
                <td className="form-input-cell">
                  <select
                    className="form-select"
                    value={formData.status}
                    onChange={(e) => handleInputChange('status', e.target.value as ComplianceDocument['status'])}
                    disabled={!canEdit || isViewing}
                  >
                    <option value="active">Active</option>
                    <option value="expiring_soon">Expiring Soon</option>
                    <option value="expired">Expired</option>
                    <option value="pending_renewal">Pending Renewal</option>
                  </select>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Client & Employee Information */}
        <div className="table-form">
          <div className="px-4 py-3 border-b border-gray-200">
            <h3 className="text-base font-medium text-gray-900">Client & Employee Information</h3>
          </div>

          <table>
            <tbody>
              <tr>
                <td className="form-label">Client Name: *</td>
                <td className="form-input-cell">
                  <input
                    type="text"
                    className="form-input"
                    value={formData.client_name}
                    onChange={(e) => handleInputChange('client_name', e.target.value)}
                    placeholder="Enter client/company name"
                    required
                    disabled={!canEdit || isViewing}
                  />
                </td>
              </tr>
              <tr>
                <td className="form-label">Employee ID: *</td>
                <td className="form-input-cell">
                  <input
                    type="text"
                    className="form-input"
                    value={formData.employee_id}
                    onChange={(e) => handleInputChange('employee_id', e.target.value)}
                    placeholder="Enter employee ID"
                    required
                    disabled={!canEdit || isViewing}
                  />
                </td>
              </tr>
              <tr>
                <td className="form-label">Employee Name: *</td>
                <td className="form-input-cell">
                  <input
                    type="text"
                    className="form-input"
                    value={formData.employee_name}
                    onChange={(e) => handleInputChange('employee_name', e.target.value)}
                    placeholder="Enter employee name"
                    required
                    disabled={!canEdit || isViewing}
                  />
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Document File & Expiration */}
        <div className="table-form">
          <div className="px-4 py-3 border-b border-gray-200">
            <h3 className="text-base font-medium text-gray-900">Document File & Expiration</h3>
          </div>

          <table>
            <tbody>
              <tr>
                <td className="form-label">Document File:</td>
                <td className="form-input-cell">
                  <div className="space-y-2">
                    {formData.file_url && (
                      <div className="flex items-center text-sm text-gray-600">
                        <FileText className="w-4 h-4 mr-2" />
                        <span>Current file: {formData.file_url.split('/').pop()}</span>
                      </div>
                    )}
                    {(canEdit && !isViewing) && (
                      <div className="flex items-center">
                        <input
                          type="file"
                          id="document-file"
                          className="hidden"
                          accept=".pdf,.doc,.docx,.txt"
                          onChange={handleFileChange}
                          disabled={!canEdit || isViewing}
                        />
                        <label
                          htmlFor="document-file"
                          className="btn-secondary flex items-center cursor-pointer"
                        >
                          <Upload className="w-4 h-4 mr-2" />
                          {formData.file_url ? 'Replace File' : 'Upload File'}
                        </label>
                        {selectedFile && (
                          <span className="ml-3 text-sm text-gray-600">
                            Selected: {selectedFile.name}
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                </td>
              </tr>
              <tr>
                <td className="form-label">Expiration Date: *</td>
                <td className="form-input-cell">
                  <div className="flex items-center">
                    <input
                      type="date"
                      className="form-input"
                      value={formData.expiration_date}
                      onChange={(e) => handleInputChange('expiration_date', e.target.value)}
                      required
                      disabled={!canEdit || isViewing}
                    />
                    <Calendar className="w-4 h-4 ml-2 text-gray-400" />
                  </div>
                  <div className="text-xs text-gray-500 mt-1">
                    System will alert 30 days before expiration
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Notes */}
        <div className="table-form">
          <div className="px-4 py-3 border-b border-gray-200">
            <h3 className="text-base font-medium text-gray-900">Additional Notes</h3>
          </div>

          <table>
            <tbody>
              <tr>
                <td className="form-label">Notes:</td>
                <td className="form-input-cell">
                  <textarea
                    className="form-input"
                    value={formData.notes}
                    onChange={(e) => handleInputChange('notes', e.target.value)}
                    placeholder="Additional notes about this document..."
                    rows={4}
                    disabled={!canEdit || isViewing}
                  />
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Metadata (for editing mode) */}
        {isEditing && formData.created_at && (
          <div className="table-form">
            <div className="px-4 py-3 border-b border-gray-200">
              <h3 className="text-base font-medium text-gray-900">Document History</h3>
            </div>

            <table>
              <tbody>
                <tr>
                  <td className="form-label">Created:</td>
                  <td className="form-input-cell">
                    <input
                      type="text"
                      className="form-input bg-gray-50"
                      value={new Date(formData.created_at).toLocaleString()}
                      disabled
                      readOnly
                    />
                  </td>
                </tr>
                <tr>
                  <td className="form-label">Last Updated:</td>
                  <td className="form-input-cell">
                    <input
                      type="text"
                      className="form-input bg-gray-50"
                      value={formData.updated_at ? new Date(formData.updated_at).toLocaleString() : 'Never'}
                      disabled
                      readOnly
                    />
                  </td>
                </tr>
                <tr>
                  <td className="form-label">Last Edited By:</td>
                  <td className="form-input-cell">
                    <input
                      type="text"
                      className="form-input bg-gray-50"
                      value={formData.last_edited_by || 'Unknown'}
                      disabled
                      readOnly
                    />
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        )}

        {canEdit && !isViewing && (
          <div className="flex justify-end space-x-4">
            <button
              type="button"
              onClick={() => navigate('/compliance')}
              className="btn-secondary"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="btn-primary flex items-center"
            >
              <Save className="w-4 h-4 mr-2" />
              {loading ? 'Saving...' : isEditing ? 'Update Document' : 'Create Document'}
            </button>
          </div>
        )}

        {!canEdit && !isViewing && (
          <div className="bg-yellow-50 border border-yellow-200 text-yellow-700 px-4 py-3 rounded">
            You do not have permission to edit compliance documents. Only HR and CEO can make changes.
          </div>
        )}
      </form>
    </div>
  );
};

export default ComplianceForm;
