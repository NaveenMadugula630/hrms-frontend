import React, { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import PageHeader from '../Common/PageHeader';
import Card from '../Common/Card';
import { Users, Settings, Shield } from 'lucide-react';
import UserManagement from './UserManagement';

const SettingsList: React.FC = () => {
  const { user, canManageUsers } = useAuth();
  const [activeTab, setActiveTab] = useState('users');

  const settingsTabs = [
    {
      id: 'users',
      name: 'User Management',
      icon: Users,
      description: 'Manage users, roles, and permissions',
      requiresPermission: 'manage_users'
    },
    {
      id: 'system',
      name: 'System Settings',
      icon: Settings,
      description: 'Configure system-wide settings',
      requiresPermission: 'manage_settings'
    },
    {
      id: 'security',
      name: 'Security',
      icon: Shield,
      description: 'Security and authentication settings',
      requiresPermission: 'manage_settings'
    }
  ];

  const availableTabs = settingsTabs.filter(tab => {
    if (tab.requiresPermission === 'manage_users') {
      return canManageUsers();
    }
    if (tab.requiresPermission === 'manage_settings') {
      return user?.role === 'super_admin' || user?.role === 'admin';
    }
    return true;
  });

  if (availableTabs.length === 0) {
    return (
      <div className="space-y-4">
        <PageHeader
          title="Settings"
          subtitle="Access Denied"
          icon={Settings}
        />
        <Card>
          <div className="p-8 text-center">
            <Shield className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">Access Restricted</h3>
            <p className="text-gray-600">
              You don't have permission to access the Settings module.
            </p>
          </div>
        </Card>
      </div>
    );
  }

  const renderTabContent = () => {
    switch (activeTab) {
      case 'users':
        return <UserManagement />;
      case 'system':
        return (
          <Card>
            <div className="p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">System Settings</h3>
              <p className="text-gray-600">System configuration options coming soon...</p>
            </div>
          </Card>
        );
      case 'security':
        return (
          <Card>
            <div className="p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Security Settings</h3>
              <p className="text-gray-600">Security configuration options coming soon...</p>
            </div>
          </Card>
        );
      default:
        return null;
    }
  };

  return (
    <div className="space-y-4">
      <PageHeader
        title="Settings"
        subtitle="Manage system settings, users, and permissions"
        icon={Settings}
      />

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="lg:col-span-1">
          <Card>
            <div className="p-4">
              <h3 className="text-sm font-medium text-gray-900 mb-3">Settings Categories</h3>
              <nav className="space-y-1">
                {availableTabs.map((tab) => {
                  const Icon = tab.icon;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      className={`w-full flex items-center px-3 py-2 text-sm font-medium rounded-xl transition-colors ${
                        activeTab === tab.id
                          ? 'bg-blue-50 text-blue-700 border border-blue-200'
                          : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                      }`}
                    >
                      <Icon className="w-4 h-4 mr-3" />
                      <div className="text-left">
                        <div>{tab.name}</div>
                        <div className="text-xs text-gray-500 mt-1">{tab.description}</div>
                      </div>
                    </button>
                  );
                })}
              </nav>
            </div>
          </Card>
        </div>

        <div className="lg:col-span-3">
          {renderTabContent()}
        </div>
      </div>
    </div>
  );
};

export default SettingsList;
