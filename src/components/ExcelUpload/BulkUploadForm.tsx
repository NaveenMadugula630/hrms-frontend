import React, { useState } from 'react';
import ExcelUploadModal from './ExcelUploadModal';
import { generateEmployeeId } from '../../utils/employeeIdGenerator';
import { workflowService } from '../../services/workflowService';

interface BulkUploadFormProps {
  module: string;
  onUploadComplete: (count: number) => void;
  templateColumns: string[];
}

const BulkUploadForm: React.FC<BulkUploadFormProps> = ({
  module,
  onUploadComplete,
  templateColumns
}) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [uploading, setUploading] = useState(false);

  const handleUpload = async (data: any[]) => {
    setUploading(true);
    try {
      let processedCount = 0;
      
      for (const row of data) {
        if (module === 'sales' || module === 'consultant-records') {
          const employeeId = generateEmployeeId('EMP');
          const employeeData = {
            ...row,
            employee_id: employeeId,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
          };
          
          await workflowService.triggerCrossModuleCreation(employeeData);
          processedCount++;
        } else {
          processedCount++;
        }
      }
      
      onUploadComplete(processedCount);
    } catch (error) {
      console.error('Bulk upload failed:', error);
    } finally {
      setUploading(false);
    }
  };

  return (
    <>
      <button
        onClick={() => setIsModalOpen(true)}
        className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 flex items-center space-x-2"
        disabled={uploading}
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
        </svg>
        <span>{uploading ? 'Uploading...' : 'Bulk Upload'}</span>
      </button>

      <ExcelUploadModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onUpload={handleUpload}
        title={`Bulk Upload ${module.charAt(0).toUpperCase() + module.slice(1)} Data`}
        templateColumns={templateColumns}
      />
    </>
  );
};

export default BulkUploadForm;
