import React from 'react';
import { Bell, LogOut, User, Menu } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import ThemeToggle from '../Common/ThemeToggle';

interface HeaderProps {
  onMenuClick: () => void;
}

const Header: React.FC<HeaderProps> = ({ onMenuClick }) => {
  const { user, logout } = useAuth();

  return (
    <header className="bg-gradient-to-r from-white via-gray-50 to-white dark:from-dark-800 dark:via-dark-700 dark:to-dark-800 shadow-lg border-b border-gray-100 dark:border-dark-600 fixed top-0 left-0 right-0 z-30 transition-colors duration-200">
      <div className="flex items-center justify-between px-4 py-3">
        <div className="flex items-center space-x-4">
          <button
            onClick={onMenuClick}
            className="lg:hidden p-2 rounded-md text-gray-600 dark:text-dark-300 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-dark-700 transition-colors"
          >
            <Menu className="w-6 h-6" />
          </button>
          
          <div className="flex items-center space-x-3">
            <img  
              src="/tekgence-logo.png" 
              alt="Tekgence" 
              className="h-8 w-auto"
            />
            <h1 className="text-lg font-bold text-gray-900 dark:text-white hidden sm:block">HRMS System</h1>
          </div>
        </div>

        <div className="flex items-center space-x-4">
          <ThemeToggle />
          
          <button className="p-2 text-gray-400 dark:text-dark-400 hover:text-gray-500 dark:hover:text-dark-300 relative hidden sm:block">
            <Bell className="w-5 h-5" />
            <span className="absolute top-0 right-0 block h-2 w-2 rounded-full bg-red-400 ring-2 ring-white dark:ring-dark-800"></span>
          </button>
          
          <div className="flex items-center space-x-3">
            <div className="flex items-center space-x-2 hidden sm:flex">
              <User className="w-5 h-5 text-gray-400 dark:text-dark-400" />
              <div className="flex flex-col">
                <span className="text-sm text-gray-700 dark:text-dark-300">Welcome, {user?.username}</span>
                {user?.role && (
                  <span className="text-xs px-2 py-0.5 bg-blue-100 text-blue-800 rounded-full capitalize">
                    {user.role.replace('_', ' ')}
                  </span>
                )}
              </div>
            </div>
            
            <button
              onClick={logout}
              className="flex items-center space-x-2 px-3 py-2 text-sm bg-red-600 text-white hover:bg-red-700 rounded-md transition-colors"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
