import React, { useState, useEffect } from 'react';
import { AlertTriangle, CheckCircle, RefreshCw, Link, Users } from 'lucide-react';
import { dataConsistencyService, DataInconsistency, ConflictResolution } from '../../services/dataConsistencyService';

const DataConsistencyPanel: React.FC = () => {
  const [inconsistencies, setInconsistencies] = useState<DataInconsistency[]>([]);
  const [resolutions, setResolutions] = useState<ConflictResolution[]>([]);
  const [loading, setLoading] = useState(false);
  const [masterRecords, setMasterRecords] = useState(0);

  useEffect(() => {
    loadConsistencyData();
  }, []);

  const loadConsistencyData = async () => {
    setLoading(true);
    try {
      const detectedInconsistencies = dataConsistencyService.detectInconsistencies();
      setInconsistencies(detectedInconsistencies);

      const allResolutions: ConflictResolution[] = [];
      
      for (const inconsistency of detectedInconsistencies) {
        const resolution = dataConsistencyService.suggestConflictResolution(inconsistency);
        const conflictResolution: ConflictResolution = {
          employeeId: inconsistency.employeeId,
          conflicts: [inconsistency],
          recommendedAction: resolution.action as 'merge' | 'update' | 'manual_review',
          confidence: resolution.confidence
        };
        allResolutions.push(conflictResolution);
      }
      
      setResolutions(allResolutions);
      setMasterRecords(dataConsistencyService.getMasterRecords().length);
    } catch (error) {
      console.error('Failed to load consistency data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleResolveConflict = async (resolution: ConflictResolution) => {
    try {
      if (resolution.recommendedAction === 'merge') {
        console.log(`Merging records for employee ${resolution.employeeId}`);
      } else if (resolution.recommendedAction === 'update') {
        console.log(`Updating records for employee ${resolution.employeeId}`);
      }
      
      await loadConsistencyData();
    } catch (error) {
      console.error('Failed to resolve conflict:', error);
    }
  };

  // const getSeverityColor = (severity: string) => {
  //   switch (severity) {
  //     case 'high':
  //       return 'text-red-600 bg-red-50 border-red-200';
  //     case 'medium':
  //       return 'text-yellow-600 bg-yellow-50 border-yellow-200';
  //     default:
  //       return 'text-blue-600 bg-blue-50 border-blue-200';
  //   }
  // };

  const getActionColor = (action: string) => {
    switch (action) {
      case 'merge':
        return 'bg-green-100 text-green-800';
      case 'update':
        return 'bg-blue-100 text-blue-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  if (loading) {
    return (
      <div className="bg-white rounded-xl border border-gray-200 p-4">
        <div className="flex items-center justify-center py-8">
          <RefreshCw className="w-6 h-6 text-blue-600 animate-spin mr-2" />
          <span className="text-gray-600">Analyzing data consistency...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-4">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-2">
          <Link className="w-5 h-5 text-blue-600" />
          <h3 className="text-lg font-semibold text-gray-900">Data Consistency Monitor</h3>
        </div>
        <button
          onClick={loadConsistencyData}
          disabled={loading}
          className="flex items-center space-x-2 px-3 py-1 text-sm bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition-colors"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="bg-blue-50 rounded-lg p-4">
          <div className="flex items-center space-x-2">
            <Users className="w-5 h-5 text-blue-600" />
            <div>
              <p className="text-sm text-blue-600 font-medium">Master Records</p>
              <p className="text-2xl font-bold text-blue-900">{masterRecords}</p>
            </div>
          </div>
        </div>

        <div className="bg-yellow-50 rounded-lg p-4">
          <div className="flex items-center space-x-2">
            <AlertTriangle className="w-5 h-5 text-yellow-600" />
            <div>
              <p className="text-sm text-yellow-600 font-medium">Inconsistencies</p>
              <p className="text-2xl font-bold text-yellow-900">{inconsistencies.length}</p>
            </div>
          </div>
        </div>

        <div className="bg-green-50 rounded-lg p-4">
          <div className="flex items-center space-x-2">
            <CheckCircle className="w-5 h-5 text-green-600" />
            <div>
              <p className="text-sm text-green-600 font-medium">Auto-Resolvable</p>
              <p className="text-2xl font-bold text-green-900">
                {resolutions.filter(r => r.recommendedAction !== 'manual_review').length}
              </p>
            </div>
          </div>
        </div>
      </div>

      {inconsistencies.length === 0 ? (
        <div className="text-center py-8">
          <CheckCircle className="w-12 h-12 text-green-500 mx-auto mb-3" />
          <p className="text-gray-600">All employee data is consistent across modules!</p>
        </div>
      ) : (
        <div className="space-y-4">
          <h4 className="font-medium text-gray-900">Detected Issues</h4>
          {inconsistencies.map((inconsistency, index) => (
            <div key={index} className="border border-gray-200 rounded-lg p-4">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-2 mb-2">
                    <AlertTriangle className="w-4 h-4 text-yellow-500" />
                    <span className="font-medium text-gray-900">
                      {inconsistency.employeeId}
                    </span>
                    <span className="text-sm text-gray-500">
                      in {inconsistency.module}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600 mb-2">{inconsistency.reason}</p>
                  <div className="text-xs text-gray-500">
                    Field: {inconsistency.field} | 
                    Current: {inconsistency.currentValue} | 
                    Suggested: {inconsistency.suggestedValue}
                  </div>
                </div>
                <div className="text-xs text-gray-500">
                  {Math.round(inconsistency.confidence * 100)}% confidence
                </div>
              </div>
            </div>
          ))}

          {resolutions.length > 0 && (
            <div className="mt-6">
              <h4 className="font-medium text-gray-900 mb-4">Suggested Resolutions</h4>
              <div className="space-y-3">
                {resolutions.map((resolution, index) => (
                  <div key={index} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <div className="flex items-center space-x-2 mb-2">
                          <span className="font-medium text-gray-900">
                            {resolution.employeeId}
                          </span>
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${getActionColor(resolution.recommendedAction)}`}>
                            {resolution.recommendedAction.replace('_', ' ')}
                          </span>
                        </div>
                        <p className="text-sm text-gray-600">
                          {resolution.conflicts.length} conflict(s) detected
                        </p>
                      </div>
                      <div className="flex items-center space-x-2">
                        <span className="text-xs text-gray-500">
                          {Math.round(resolution.confidence * 100)}% confidence
                        </span>
                        {resolution.recommendedAction !== 'manual_review' && (
                          <button
                            onClick={() => handleResolveConflict(resolution)}
                            className="px-3 py-1 bg-blue-600 text-white text-xs rounded hover:bg-blue-700 transition-colors"
                          >
                            Resolve
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default DataConsistencyPanel;
