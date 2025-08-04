import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User, LoginRequest } from '../types';
import { authApi } from '../services/api';
import { 
  hasModuleAccess, 
  canEditModule, 
  canEditField, 
  hasPermission, 
  getModulesForRole,
  canApprove,
  canManageUsers,
  canViewFinancials,
  canEditFinancials,
  canManageCompliance,
  canManageImmigration,
  isReadOnlyForModule,
  getFieldAccessLevel
} from '../utils/rbac';

interface AuthContextType {
  user: User | null;
  login: (credentials: LoginRequest) => Promise<void>;
  logout: () => void;
  loading: boolean;
  hasModuleAccess: (module: string) => boolean;
  canEditModule: (module: string) => boolean;
  canEditField: (fieldName: string) => boolean;
  hasPermission: (permission: string) => boolean;
  getModulesForRole: () => string[];
  canApprove: () => boolean;
  canManageUsers: () => boolean;
  canViewFinancials: () => boolean;
  canEditFinancials: () => boolean;
  canManageCompliance: () => boolean;
  canManageImmigration: () => boolean;
  isReadOnlyForModule: (module: string) => boolean;
  getFieldAccessLevel: (fieldName: string) => 'edit' | 'readonly' | 'hidden';
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const initAuth = async () => {
      const token = localStorage.getItem('access_token');
      const savedUser = localStorage.getItem('user');
      
      if (token && savedUser) {
        try {
          const userData = JSON.parse(savedUser);
          setUser(userData);
          
          if (!token.startsWith('mock_token_')) {
            await authApi.getCurrentUser();
          }
        } catch (error) {
          if (!token.startsWith('mock_token_')) {
            localStorage.removeItem('access_token');
            localStorage.removeItem('user');
            setUser(null);
          }
        }
      }
      setLoading(false);
    };

    initAuth();
  }, []);

  const login = async (credentials: LoginRequest) => {
    try {
      const response = await authApi.login(credentials);
      
      localStorage.setItem('access_token', response.access_token);
      localStorage.setItem('user', JSON.stringify(response.user));
      setUser(response.user);
    } catch (error) {
      throw error;
    }
  };

  const logout = () => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('user');
    setUser(null);
  };

  const authHelpers = {
    hasModuleAccess: (module: string) => user ? hasModuleAccess(user.role, module) : false,
    canEditModule: (module: string) => user ? canEditModule(user.role, module) : false,
    canEditField: (fieldName: string) => user ? canEditField(user.role, fieldName) : false,
    hasPermission: (permission: string) => user ? hasPermission(user.role, permission) : false,
    getModulesForRole: () => user ? getModulesForRole(user.role) : [],
    canApprove: () => user ? canApprove(user.role) : false,
    canManageUsers: () => user ? canManageUsers(user.role) : false,
    canViewFinancials: () => user ? canViewFinancials(user.role) : false,
    canEditFinancials: () => user ? canEditFinancials(user.role) : false,
    canManageCompliance: () => user ? canManageCompliance(user.role) : false,
    canManageImmigration: () => user ? canManageImmigration(user.role) : false,
    isReadOnlyForModule: (module: string) => user ? isReadOnlyForModule(user.role, module) : true,
    getFieldAccessLevel: (fieldName: string) => user ? getFieldAccessLevel(user.role, fieldName) : 'hidden' as const
  };

  const value = {
    user,
    login,
    logout,
    loading,
    ...authHelpers
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};
