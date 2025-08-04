import React, { useState, useEffect } from 'react';
import { TrendingUp, Users, AlertTriangle, CheckCircle, Clock, Zap } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { aiService } from '../../services/aiService';
import { dataConsistencyService } from '../../services/dataConsistencyService';
import Card from './Card';
import PredictiveInsights from './PredictiveInsights';
import DataConsistencyPanel from './DataConsistencyPanel';
import WorkflowAutomation from './WorkflowAutomation';

interface SmartDashboardProps {
  className?: string;
}

interface DashboardMetrics {
  totalEmployees: number;
  pendingOnboarding: number;
  expiringVisas: number;
  complianceIssues: number;
  activeWorkflows: number;
  dataConsistencyScore: number;
}

const SmartDashboard: React.FC<SmartDashboardProps> = ({ className = "" }) => {
  const { user } = useAuth();
  const [metrics, setMetrics] = useState<DashboardMetrics>({
    totalEmployees: 0,
    pendingOnboarding: 0,
    expiringVisas: 0,
    complianceIssues: 0,
    activeWorkflows: 0,
    dataConsistencyScore: 0
  });
  const [loading, setLoading] = useState(true);
  const [insights, setInsights] = useState<any[]>([]);
  console.log('Insights loaded:', insights);

  useEffect(() => {
    loadDashboardData();
  }, [user]);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      
      const masterRecords = dataConsistencyService.getMasterRecords();
      const inconsistencies = dataConsistencyService.detectInconsistencies();
      const aiInsights = await aiService.generateInsights(user?.role || 'user', []);

      const calculatedMetrics: DashboardMetrics = {
        totalEmployees: masterRecords.length,
        pendingOnboarding: Math.floor(masterRecords.length * 0.15),
        expiringVisas: Math.floor(masterRecords.length * 0.08),
        complianceIssues: inconsistencies.length,
        activeWorkflows: Math.floor(masterRecords.length * 0.12),
        dataConsistencyScore: Math.max(0, 100 - (inconsistencies.length * 5))
      };

      setMetrics(calculatedMetrics);
      setInsights(aiInsights);
    } catch (error) {
      console.error('Failed to load dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getMetricColor = (value: number, threshold: number, reverse = false) => {
    if (reverse) {
      return value >= threshold ? 'text-green-600' : 'text-red-600';
    }
    return value <= threshold ? 'text-green-600' : 'text-red-600';
  };

  const getConsistencyScoreColor = (score: number) => {
    if (score >= 90) return 'text-green-600';
    if (score >= 70) return 'text-yellow-600';
    return 'text-red-600';
  };

  if (loading) {
    return (
      <div className={`space-y-6 ${className}`}>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => (
            <Card key={i} className="animate-pulse">
              <div className="p-4">
                <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                <div className="h-8 bg-gray-200 rounded w-1/2"></div>
              </div>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className={`space-y-6 ${className}`}>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
          <div className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-blue-600">Total Employees</p>
                <p className="text-3xl font-bold text-blue-900">{metrics.totalEmployees}</p>
              </div>
              <Users className="w-8 h-8 text-blue-500" />
            </div>
            <div className="mt-4 flex items-center text-sm">
              <TrendingUp className="w-4 h-4 text-green-500 mr-1" />
              <span className="text-green-600">+12% from last month</span>
            </div>
          </div>
        </Card>

        <Card className="bg-gradient-to-br from-yellow-50 to-yellow-100 border-yellow-200">
          <div className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-yellow-600">Pending Onboarding</p>
                <p className={`text-3xl font-bold ${getMetricColor(metrics.pendingOnboarding, 5)}`}>
                  {metrics.pendingOnboarding}
                </p>
              </div>
              <Clock className="w-8 h-8 text-yellow-500" />
            </div>
            <div className="mt-4 text-sm text-yellow-700">
              Avg. completion: 3.2 days
            </div>
          </div>
        </Card>

        <Card className="bg-gradient-to-br from-red-50 to-red-100 border-red-200">
          <div className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-red-600">Expiring Visas</p>
                <p className={`text-3xl font-bold ${getMetricColor(metrics.expiringVisas, 3)}`}>
                  {metrics.expiringVisas}
                </p>
              </div>
              <AlertTriangle className="w-8 h-8 text-red-500" />
            </div>
            <div className="mt-4 text-sm text-red-700">
              Next 90 days
            </div>
          </div>
        </Card>

        <Card className="bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200">
          <div className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-purple-600">Compliance Issues</p>
                <p className={`text-3xl font-bold ${getMetricColor(metrics.complianceIssues, 2)}`}>
                  {metrics.complianceIssues}
                </p>
              </div>
              <CheckCircle className="w-8 h-8 text-purple-500" />
            </div>
            <div className="mt-4 text-sm text-purple-700">
              Requires attention
            </div>
          </div>
        </Card>

        <Card className="bg-gradient-to-br from-green-50 to-green-100 border-green-200">
          <div className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-green-600">Active Workflows</p>
                <p className="text-3xl font-bold text-green-900">{metrics.activeWorkflows}</p>
              </div>
              <Zap className="w-8 h-8 text-green-500" />
            </div>
            <div className="mt-4 text-sm text-green-700">
              Automated processes
            </div>
          </div>
        </Card>

        <Card className="bg-gradient-to-br from-indigo-50 to-indigo-100 border-indigo-200">
          <div className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-indigo-600">Data Consistency</p>
                <p className={`text-3xl font-bold ${getConsistencyScoreColor(metrics.dataConsistencyScore)}`}>
                  {metrics.dataConsistencyScore}%
                </p>
              </div>
              <TrendingUp className="w-8 h-8 text-indigo-500" />
            </div>
            <div className="mt-4 text-sm text-indigo-700">
              Cross-module accuracy
            </div>
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <PredictiveInsights
          userRole={user?.role || 'user'}
          moduleData={[]}
          currentModule="dashboard"
        />
        
        <DataConsistencyPanel />
      </div>

      <WorkflowAutomation
        currentModule="dashboard"
        employeeData={{}}
      />
    </div>
  );
};

export default SmartDashboard;
