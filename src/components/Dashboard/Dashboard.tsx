import React, { useState, useEffect } from 'react';
import { 
  Users, 
  Clock, 
  FileText, 
  AlertTriangle, 
  CheckCircle, 
  TrendingUp,
  Activity,
  Bell
} from 'lucide-react';
import { dashboardApi } from '../../services/api';
import { DashboardStats } from '../../types';
import { useAuth } from '../../contexts/AuthContext';
import StatCard from '../Common/StatCard';
import Card from '../Common/Card';
import PageHeader from '../Common/PageHeader';
import TrustIndicators from '../Common/TrustIndicators';
import FeatureShowcase from '../Common/FeatureShowcase';
import FeaturedModules from './FeaturedModules';
import PredictiveInsights from '../Common/PredictiveInsights';
import ContextualAssistant from '../Common/ContextualAssistant';

const Dashboard: React.FC = () => {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [recentActivity, setRecentActivity] = useState<any[]>([]);
  const [alerts, setAlerts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [statsData, activityData, alertsData] = await Promise.all([
          dashboardApi.getStats(),
          dashboardApi.getRecentActivity(),
          dashboardApi.getAlerts(),
        ]);
        
        setStats(statsData);
        setRecentActivity(activityData.activities || []);
        setAlerts(alertsData.alerts || []);
      } catch (error) {
        console.error('Failed to fetch dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-pulse">
          <div className="w-8 h-8 bg-primary-200 rounded-full animate-bounce"></div>
        </div>
        <div className="ml-3 text-lg text-neutral-600">Loading dashboard...</div>
      </div>
    );
  }

  const statCards = [
    {
      title: 'Total Employees',
      value: stats?.total_employees || 0,
      icon: Users,
      color: 'blue' as const,
      variant: 'gradient' as const,
      trend: { value: 12, isPositive: true }
    },
    {
      title: 'Pending Onboarding',
      value: stats?.pending_onboarding || 0,
      icon: Clock,
      color: 'yellow' as const,
      variant: 'warning' as const,
      trend: { value: 5, isPositive: false }
    },
    {
      title: 'Active Contracts',
      value: stats?.active_contracts || 0,
      icon: FileText,
      color: 'green' as const,
      variant: 'success' as const,
      trend: { value: 8, isPositive: true }
    },
    {
      title: 'Pending Approvals',
      value: stats?.pending_approvals || 0,
      icon: CheckCircle,
      color: 'purple' as const,
      variant: 'primary' as const,
    },
    {
      title: 'Expiring Visas',
      value: stats?.expiring_visas || 0,
      icon: AlertTriangle,
      color: 'red' as const,
      variant: 'default' as const,
    },
    {
      title: 'Compliance Alerts',
      value: stats?.compliance_alerts || 0,
      icon: TrendingUp,
      color: 'orange' as const,
      variant: 'default' as const,
    },
  ];

  const getStatusColor = (status: string) => {
    switch (status?.toLowerCase()) {
      case 'completed':
      case 'approved':
        return 'bg-success-100 text-success-800';
      case 'pending':
        return 'bg-warning-100 text-warning-800';
      case 'rejected':
      case 'error':
        return 'bg-error-100 text-error-800';
      default:
        return 'bg-neutral-100 text-neutral-800';
    }
  };

  return (
    <div className="space-y-8 animate-fade-in bg-gradient-to-br from-gray-50 via-white to-gray-50 dark:from-dark-900 dark:via-dark-800 dark:to-dark-900 min-h-screen p-4">
      <PageHeader
        title={`Dashboard - ${user?.role?.toUpperCase()} View`}
        subtitle={`Welcome back, ${user?.username}! Here's what's happening today.`}
        icon={Activity}
      />

      {/* Predictive Insights */}
      <PredictiveInsights 
        userRole="user" 
        moduleData={[]} 
        currentModule="dashboard" 
      />

      {/* Trust Indicators */}
      <TrustIndicators />

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 lg:gap-6">
        {statCards.map((card, index) => (
          <StatCard
            key={index}
            title={card.title}
            value={card.value}
            icon={card.icon}
            color={card.color}
            variant={card.variant}
            trend={card.trend}
            className="hover:scale-105 transition-transform duration-200"
          />
        ))}
      </div>

      {/* Feature Showcase */}
      <FeatureShowcase />
      
      {/* Featured Modules */}
      <FeaturedModules />

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 lg:gap-6">
        {/* Recent Activity */}
        <Card 
          title="Recent Activity" 
          icon={Activity}
          variant="elevated"
          className="h-fit"
        >
          {recentActivity.length > 0 ? (
            <div className="space-y-3">
              {recentActivity.slice(0, 8).map((activity, index) => (
                <div key={index} className="flex items-center justify-between px-3 py-2 bg-neutral-50 dark:bg-dark-700 rounded-xl hover:bg-neutral-100 dark:hover:bg-dark-600 transition-colors">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3">
                      <div className="w-2 h-2 bg-primary-500 rounded-full"></div>
                      <div>
                        <p className="font-medium text-neutral-900 dark:text-white capitalize">{activity.type}</p>
                        <p className="text-sm text-neutral-600 dark:text-dark-300 mt-1">{activity.title}</p>
                      </div>
                    </div>
                  </div>
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(activity.status)}`}>
                    {activity.status}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <Activity className="w-12 h-12 text-neutral-400 dark:text-dark-400 mx-auto mb-4" />
              <p className="text-neutral-500 dark:text-dark-300">No recent activity</p>
            </div>
          )}
        </Card>

        {/* System Alerts */}
        <Card 
          title="System Alerts" 
          icon={Bell}
          variant="elevated"
          className="h-fit"
        >
          {alerts.length > 0 ? (
            <div className="space-y-3">
              {alerts.slice(0, 8).map((alert, index) => (
                <div
                  key={index}
                  className={`px-3 py-2 rounded-xl border-l-4 ${
                    alert.severity === 'high' 
                      ? 'bg-error-50 border-error-500' 
                      : alert.severity === 'medium'
                      ? 'bg-warning-50 border-warning-500'
                      : 'bg-primary-50 border-primary-500'
                  }`}
                >
                  <div className="flex items-start space-x-3">
                    <AlertTriangle className={`w-5 h-5 mt-0.5 ${
                      alert.severity === 'high' 
                        ? 'text-error-600' 
                        : alert.severity === 'medium'
                        ? 'text-warning-600'
                        : 'text-primary-600'
                    }`} />
                    <div className="flex-1">
                      <h4 className="font-medium text-neutral-900 dark:text-white">{alert.title}</h4>
                      <p className="text-sm text-neutral-600 dark:text-dark-300 mt-1">{alert.description}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <Bell className="w-12 h-12 text-neutral-400 dark:text-dark-400 mx-auto mb-4" />
              <p className="text-neutral-500 dark:text-dark-300">No active alerts</p>
              <p className="text-xs text-neutral-400 dark:text-dark-400 mt-1">All systems are running smoothly</p>
            </div>
          )}
        </Card>
      </div>

      <ContextualAssistant 
        currentModule="dashboard" 
        currentPage="main" 
        contextData={{ user: user?.role }} 
      />
    </div>
  );
};

export default Dashboard;
