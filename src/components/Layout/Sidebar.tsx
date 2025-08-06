import React from 'react';
import { NavLink } from 'react-router-dom';
import { 
  Users, 
  FileText, 
  Clock, 
  DollarSign, 
  Shield, 
  CheckSquare, 
  BarChart3, 
  Settings,
  Home,
  Plane,
  UserCheck,
  TrendingUp,
  X
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { workflowService } from '../../services/workflowService';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ isOpen, onClose }) => {
  const { user, hasModuleAccess } = useAuth();
  

  const navigation = [
    { name: 'Dashboard', href: '/dashboard', icon: Home, module: 'dashboard' },
    { name: 'HR Module', href: '/onboarding', icon: UserCheck, module: 'onboarding' },
    { name: 'Immigration', href: '/immigration', icon: Plane, module: 'immigration' },
    { name: 'Timesheets', href: '/timesheets', icon: Clock, module: 'timesheets' },
    { name: 'Contracts', href: '/contracts', icon: FileText, module: 'contracts' },
    { name: 'Sales', href: '/sales', icon: TrendingUp, module: 'sales' },
    { name: 'CEO Approvals', href: '/ceo-approvals', icon: CheckSquare, module: 'ceo_approvals' },
    { name: 'SPOC Management', href: '/spoc', icon: Users, module: 'spoc' },
    { name: 'Financials', href: '/financials', icon: DollarSign, module: 'financials' },
    { name: 'Compliance', href: '/compliance', icon: Shield, module: 'compliance' },
    { name: 'Reports', href: '/reports', icon: BarChart3, module: 'reports' },
    { name: 'Settings', href: '/settings', icon: Settings, module: 'settings' },
  ];

  const filteredNavigation = navigation.filter(item => {
    if (!hasModuleAccess(item.module)) {
      return false;
    }
    
    if (user?.username && item.module !== 'dashboard' && item.module !== 'sales') {
      return workflowService.getModuleVisibility(user?.employee_id || user.username, item.module);
    }
    
    return true;
  });

  return (
    <aside 
      className={`
        fixed top-16 left-0 z-40 h-[calc(100vh-4rem)] bg-gradient-to-b from-white via-gray-50 to-white border-r border-gray-100 shadow-xl
        transform transition-all duration-300 ease-in-out
        ${isOpen ? 'translate-x-0' : '-translate-x-full'}
        lg:translate-x-0 lg:static lg:top-0 lg:h-screen lg:shadow-md
        w-64 lg:w-56 xl:w-60
      `}
    >
      {/* Mobile close button - no logo duplication */}
      <div className="lg:hidden flex items-center justify-end p-3 border-b border-gray-200">
        <button
          onClick={onClose}
          className="p-2 rounded-md text-gray-600 hover:text-gray-900 hover:bg-gray-100 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Desktop header - no logo, just spacing */}
      <div className="hidden lg:block h-16 border-b border-gray-200"></div>
      
      <nav className="flex-1 px-2 py-3 space-y-0.5 overflow-y-auto">
        {filteredNavigation.map((item) => (
          <NavLink
            key={item.name}
            to={item.href}
            onClick={() => onClose()}
            className={({ isActive }) =>
              `group flex items-center px-3 py-2 text-sm font-medium rounded-lg transition-colors ${
                isActive
                  ? 'bg-blue-100 text-blue-700 border-r-2 border-blue-500'
                  : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
              }`
            }
            title={item.name}
          >
            <item.icon
              className="flex-shrink-0 w-4 h-4 mr-2"
              aria-hidden="true"
            />
            <span className="truncate text-xs lg:text-sm">{item.name}</span>
          </NavLink>
        ))}
      </nav>
      
      <div className="flex-shrink-0 px-2 py-3 border-t border-gray-200">
        <div className="flex items-center">
          <div className="flex-shrink-0">
            <div className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center">
              <span className="text-xs font-medium text-white">
                {user?.first_name?.[0]}{user?.last_name?.[0]}
              </span>
            </div>
          </div>
          <div className="ml-2 min-w-0 flex-1">
            <p className="text-xs font-medium text-gray-700 truncate">
              {user?.first_name} {user?.last_name}
            </p>
            <p className="text-xs text-gray-500 capitalize truncate">{user?.role}</p>
          </div>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
