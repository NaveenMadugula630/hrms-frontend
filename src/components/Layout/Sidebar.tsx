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

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ isOpen, onClose }) => {
  const { user, hasModuleAccess } = useAuth();

  const navigation = [
    { name: 'Dashboard', href: '/dashboard', icon: Home, module: 'dashboard' },
    { name: 'Employee Onboarding', href: '/onboarding', icon: UserCheck, module: 'onboarding' },
    { name: 'Immigration', href: '/immigration', icon: Plane, module: 'immigration' },
    { name: 'Timesheets', href: '/timesheets', icon: Clock, module: 'timesheets' },
    { name: 'Contracts', href: '/contracts', icon: FileText, module: 'contracts' },
    { name: 'Sales', href: '/sales', icon: TrendingUp, module: 'sales' },
    { name: 'CEO Approvals', href: '/ceo-approvals', icon: CheckSquare, module: 'ceo_approvals' },
    { name: 'SPOC Management', href: '/spoc', icon: Users, module: 'spoc' },
    { name: 'Financials', href: '/financials', icon: DollarSign, module: 'financials' },
    { name: 'Compliance', href: '/compliance', icon: Shield, module: 'compliance' },
    { name: 'Reports', href: '/reports', icon: BarChart3, module: 'reports' },
    { name: 'Settings', href: '/settings', icon: Settings, module: 'authentication' },
  ];

  const filteredNavigation = navigation.filter(item => 
    hasModuleAccess(item.module)
  );

  return (
    <aside className={`
      fixed top-16 left-0 z-40 w-64 h-[calc(100vh-4rem)] bg-white border-r border-gray-200 shadow-lg
      transform transition-transform duration-300 ease-in-out
      ${isOpen ? 'translate-x-0' : '-translate-x-full'}
      lg:translate-x-0 lg:static lg:top-0 lg:h-screen lg:shadow-sm
    `}>
      {/* Mobile close button */}
      <div className="lg:hidden flex items-center justify-between p-4 border-b border-gray-200">
        <div className="flex items-center space-x-3">
          <img  
            src="/home/ubuntu/attachments/6ccde325-ac55-4a0f-a134-134a708b3b18/tekgence_color_Logo.png" 
            alt="Tekgence" 
            className="h-6 w-auto"
          />
          <h1 className="text-lg font-bold text-gray-900">HRMS</h1>
        </div>
        <button
          onClick={onClose}
          className="p-2 rounded-md text-gray-600 hover:text-gray-900 hover:bg-gray-100 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Desktop header */}
      <div className="hidden lg:flex items-center justify-center h-16 px-4 border-b border-gray-200">
        <div className="flex items-center space-x-3">
          <img  
            src="/home/ubuntu/attachments/6ccde325-ac55-4a0f-a134-134a708b3b18/tekgence_color_Logo.png" 
            alt="Tekgence" 
            className="h-8 w-auto"
          />
          <h1 className="text-xl font-bold text-gray-900">HRMS</h1>
        </div>
      </div>
      
      <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
        {filteredNavigation.map((item) => (
          <NavLink
            key={item.name}
            to={item.href}
            onClick={() => onClose()}
            className={({ isActive }) =>
              `group flex items-center px-3 py-3 text-sm font-medium rounded-lg transition-colors ${
                isActive
                  ? 'bg-blue-100 text-blue-700 border-r-2 border-blue-500'
                  : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
              }`
            }
          >
            <item.icon
              className="flex-shrink-0 w-5 h-5 mr-3"
              aria-hidden="true"
            />
            <span className="truncate">{item.name}</span>
          </NavLink>
        ))}
      </nav>
      
      <div className="flex-shrink-0 px-4 py-4 border-t border-gray-200">
        <div className="flex items-center">
          <div className="flex-shrink-0">
            <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center">
              <span className="text-sm font-medium text-white">
                {user?.first_name?.[0]}{user?.last_name?.[0]}
              </span>
            </div>
          </div>
          <div className="ml-3 min-w-0 flex-1">
            <p className="text-sm font-medium text-gray-700 truncate">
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
