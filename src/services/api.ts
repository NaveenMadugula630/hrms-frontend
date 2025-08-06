import axios from 'axios';
import { LoginRequest, LoginResponse, User } from '../types';

const API_BASE_URL = 'https://app-ndkroppj.fly.dev';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000, // 10 second timeout
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('access_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('access_token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export const authApi = {
  login: async (credentials: LoginRequest): Promise<LoginResponse> => {
    try {
      const response = await api.post('/auth/login', credentials);
      console.log('✅ Auth API login success:', response.data);
      return response.data;
    } catch (error: any) {
      console.log('🔄 Auth API failed, using mock fallback');
      if (error.code === 'ECONNABORTED' || error.message?.includes('timeout')) {
        console.log('⏰ Auth API timeout, falling back to mock authentication');
      }
      const { userStorage } = await import('./userStorage');
      const user = userStorage.findByCredentials(credentials.username, credentials.password);
      if (!user) {
        throw new Error('Invalid credentials');
      }
      const { password, ...userWithoutPassword } = user;
      return {
        access_token: 'mock_token_' + Date.now(),
        token_type: 'Bearer',
        user: userWithoutPassword
      };
    }
  },

  register: async (userData: any) => {
    try {
      const response = await api.post('/auth/register', userData);
      return response.data;
    } catch (error) {
      console.log('🔄 Register API failed, using mock fallback');
      throw new Error('Registration not available in offline mode');
    }
  },

  getCurrentUser: async (): Promise<User> => {
    try {
      const response = await api.get('/auth/me');
      return response.data;
    } catch (error) {
      console.log('🔄 getCurrentUser API failed, using mock fallback');
      const savedUser = localStorage.getItem('user');
      if (savedUser) {
        return JSON.parse(savedUser);
      }
      throw new Error('No user found');
    }
  },
};

export const onboardingApi = {
  getAll: async (params?: any) => {
    try {
      const response = await api.get('/onboarding/', { params });
      console.log('✅ Onboarding API getAll success:', response.data);
      
      if (!response.data || response.data.length === 0) {
        console.log('🔄 Backend returned empty data, checking local storage fallback');
        const { onboardingStorage } = await import('./onboardingStorage');
        const allRecords = onboardingStorage.getAll();
        
        if (allRecords && allRecords.length > 0) {
          console.log('📦 Using local storage data:', allRecords.length, 'records found');
          
          let filteredRecords = allRecords;
          if (params?.search) {
            const searchTerm = params.search.toLowerCase();
            filteredRecords = filteredRecords.filter(record => 
              record.first_name?.toLowerCase().includes(searchTerm) ||
              record.last_name?.toLowerCase().includes(searchTerm) ||
              record.email?.toLowerCase().includes(searchTerm) ||
              record.employee_id?.toLowerCase().includes(searchTerm)
            );
          }
          if (params?.status) {
            filteredRecords = filteredRecords.filter(record => 
              record.onboarding_status === params.status
            );
          }
          
          return filteredRecords;
        }
      }
      
      return response.data;
    } catch (error: any) {
      console.log('🔄 Onboarding API failed, using mock fallback');
      if (error.code === 'ECONNABORTED' || error.message?.includes('timeout')) {
        console.log('⏰ Onboarding API timeout');
      }
      const { onboardingStorage } = await import('./onboardingStorage');
      const allRecords = onboardingStorage.getAll();
      
      let filteredRecords = allRecords;
      if (params?.search) {
        const searchTerm = params.search.toLowerCase();
        filteredRecords = filteredRecords.filter(record => 
          record.first_name?.toLowerCase().includes(searchTerm) ||
          record.last_name?.toLowerCase().includes(searchTerm) ||
          record.email?.toLowerCase().includes(searchTerm) ||
          record.employee_id?.toLowerCase().includes(searchTerm)
        );
      }
      if (params?.status) {
        filteredRecords = filteredRecords.filter(record => 
          record.onboarding_status === params.status
        );
      }
      
      return filteredRecords;
    }
  },

  getById: async (employeeId: string) => {
    try {
      const response = await api.get(`/onboarding/${employeeId}`);
      console.log('✅ Onboarding API getById success:', response.data);
      return response.data;
    } catch (error: any) {
      console.log('🔄 Onboarding API failed, using mock fallback');
      if (error.code === 'ECONNABORTED' || error.message?.includes('timeout')) {
        console.log('⏰ Onboarding API timeout');
      }
      const { onboardingStorage } = await import('./onboardingStorage');
      return onboardingStorage.getById(employeeId);
    }
  },

  create: async (data: any) => {
    try {
      const response = await api.post('/onboarding/', data);
      console.log('✅ Onboarding API create success:', response.data);
      return response.data;
    } catch (error: any) {
      console.log('🔄 Onboarding API failed, using mock fallback');
      if (error.code === 'ECONNABORTED' || error.message?.includes('timeout')) {
        console.log('⏰ Onboarding API timeout');
      }
      const { onboardingStorage } = await import('./onboardingStorage');
      const newRecord = onboardingStorage.create(data);
      return newRecord;
    }
  },

  updateStatus: async (employeeId: string, status: string) => {
    try {
      const response = await api.put(`/onboarding/${employeeId}/status`, null, {
        params: { status },
      });
      console.log('✅ Onboarding status update success:', response.data);
      return response.data;
    } catch (error: any) {
      console.log('🔄 Onboarding API failed, using mock fallback');
      if (error.code === 'ECONNABORTED' || error.message?.includes('timeout')) {
        console.log('⏰ Onboarding API timeout');
      }
      const { onboardingStorage } = await import('./onboardingStorage');
      const updatedRecord = onboardingStorage.updateStatus(employeeId, status);
      if (!updatedRecord) {
        throw new Error('Employee not found');
      }
      return updatedRecord;
    }
  },

  updateChecklist: async (employeeId: string, checklist: any) => {
    try {
      const response = await api.put(`/onboarding/${employeeId}/checklist`, checklist);
      console.log('✅ Onboarding checklist update success:', response.data);
      return response.data;
    } catch (error: any) {
      console.log('🔄 Onboarding API failed, using mock fallback');
      if (error.code === 'ECONNABORTED' || error.message?.includes('timeout')) {
        console.log('⏰ Onboarding API timeout');
      }
      throw new Error('Unable to update checklist - service unavailable');
    }
  },
};

export const immigrationApi = {
  getAll: async (params?: any) => {
    try {
      const response = await api.get('/immigration', { params });
      console.log('✅ Immigration API getAll success:', response.data);
      return response.data;
    } catch (error: any) {
      console.log('🔄 Immigration API failed, using mock fallback');
      if (error.code === 'ECONNABORTED' || error.message?.includes('timeout')) {
        console.log('⏰ Immigration API timeout');
      }
      const { immigrationStorage } = await import('./immigrationStorage');
      const records = immigrationStorage.getAll();
      return records;
    }
  },

  getById: async (immigrationId: number) => {
    try {
      const response = await api.get(`/immigration/record/${immigrationId}`);
      console.log('✅ Immigration API getById success:', response.data);
      return response.data;
    } catch (error: any) {
      console.log('🔄 Immigration API failed, using mock fallback');
      if (error.code === 'ECONNABORTED' || error.message?.includes('timeout')) {
        console.log('⏰ Immigration API timeout');
      }
      return null;
    }
  },

  getByEmployee: async (employeeId: string) => {
    try {
      const response = await api.get(`/immigration/${employeeId}`);
      console.log('✅ Immigration API getByEmployee success:', response.data);
      return response.data;
    } catch (error: any) {
      console.log('🔄 Immigration API failed, using mock fallback');
      if (error.code === 'ECONNABORTED' || error.message?.includes('timeout')) {
        console.log('⏰ Immigration API timeout');
      }
      return null;
    }
  },

  create: async (data: any) => {
    try {
      const response = await api.post('/immigration', data);
      console.log('✅ Immigration API create success:', response.data);
      return response.data;
    } catch (error: any) {
      console.log('🔄 Immigration API failed, using mock fallback');
      if (error.code === 'ECONNABORTED' || error.message?.includes('timeout')) {
        console.log('⏰ Immigration API timeout');
      }
      const { immigrationStorage } = await import('./immigrationStorage');
      const newRecord = immigrationStorage.create(data);
      return newRecord;
    }
  },

  update: async (immigrationId: number, data: any) => {
    try {
      const response = await api.put(`/immigration/${immigrationId}`, data);
      console.log('✅ Immigration API update success:', response.data);
      return response.data;
    } catch (error: any) {
      console.log('🔄 Immigration API failed, using mock fallback');
      if (error.code === 'ECONNABORTED' || error.message?.includes('timeout')) {
        console.log('⏰ Immigration API timeout');
      }
      const { immigrationStorage } = await import('./immigrationStorage');
      const updatedRecord = immigrationStorage.update(immigrationId, data);
      if (!updatedRecord) {
        throw new Error('Immigration record not found');
      }
      return updatedRecord;
    }
  },

  updateStatus: async (immigrationId: number, visaStatus: string) => {
    try {
      const response = await api.put(`/immigration/${immigrationId}/status`, null, {
        params: { visa_status: visaStatus },
      });
      console.log('✅ Immigration API updateStatus success:', response.data);
      return response.data;
    } catch (error: any) {
      console.log('🔄 Immigration API failed, using mock fallback');
      if (error.code === 'ECONNABORTED' || error.message?.includes('timeout')) {
        console.log('⏰ Immigration API timeout');
      }
      throw new Error('Unable to update immigration status - service unavailable');
    }
  },

  getExpiringAlerts: async (days: number = 30) => {
    try {
      const response = await api.get('/immigration/alerts/expiring', {
        params: { days },
      });
      console.log('✅ Immigration API getExpiringAlerts success:', response.data);
      return response.data;
    } catch (error: any) {
      console.log('🔄 Immigration API failed, using mock fallback');
      if (error.code === 'ECONNABORTED' || error.message?.includes('timeout')) {
        console.log('⏰ Immigration API timeout');
      }
      return [];
    }
  },
};

export const timesheetApi = {
  getAll: async (params?: any) => {
    try {
      const response = await api.get('/timesheets', { params });
      console.log('✅ Timesheet API getAll success:', response.data);
      return response.data;
    } catch (error: any) {
      console.log('🔄 Timesheet API failed, using mock fallback');
      if (error.code === 'ECONNABORTED' || error.message?.includes('timeout')) {
        console.log('⏰ Timesheet API timeout');
      }
      const { timesheetStorage } = await import('./timesheetStorage');
      const records = timesheetStorage.getAll();
      return records;
    }
  },

  getById: async (timesheetId: number) => {
    try {
      const response = await api.get(`/timesheets/${timesheetId}`);
      console.log('✅ Timesheet API getById success:', response.data);
      return response.data;
    } catch (error: any) {
      console.log('🔄 Timesheet API failed, using mock fallback');
      if (error.code === 'ECONNABORTED' || error.message?.includes('timeout')) {
        console.log('⏰ Timesheet API timeout');
      }
      return null;
    }
  },

  create: async (data: any) => {
    try {
      const response = await api.post('/timesheets', data);
      console.log('✅ Timesheet API create success:', response.data);
      return response.data;
    } catch (error: any) {
      console.log('🔄 Timesheet API failed, using mock fallback');
      if (error.code === 'ECONNABORTED' || error.message?.includes('timeout')) {
        console.log('⏰ Timesheet API timeout');
      }
      const { timesheetStorage } = await import('./timesheetStorage');
      const newRecord = timesheetStorage.create(data);
      return newRecord;
    }
  },

  update: async (timesheetId: number, data: any) => {
    try {
      const response = await api.put(`/timesheets/${timesheetId}`, data);
      console.log('✅ Timesheet API update success:', response.data);
      return response.data;
    } catch (error: any) {
      console.log('🔄 Timesheet API failed, using mock fallback');
      if (error.code === 'ECONNABORTED' || error.message?.includes('timeout')) {
        console.log('⏰ Timesheet API timeout');
      }
      throw new Error('Unable to update timesheet - service unavailable');
    }
  },

  submit: async (timesheetId: number) => {
    try {
      const response = await api.put(`/timesheets/${timesheetId}/submit`);
      console.log('✅ Timesheet API submit success:', response.data);
      return response.data;
    } catch (error: any) {
      console.log('🔄 Timesheet API failed, using mock fallback');
      if (error.code === 'ECONNABORTED' || error.message?.includes('timeout')) {
        console.log('⏰ Timesheet API timeout');
      }
      throw new Error('Unable to submit timesheet - service unavailable');
    }
  },

  approve: async (timesheetId: number) => {
    try {
      const response = await api.put(`/timesheets/${timesheetId}/approve`);
      console.log('✅ Timesheet API approve success:', response.data);
      return response.data;
    } catch (error: any) {
      console.log('🔄 Timesheet API failed, using mock fallback');
      if (error.code === 'ECONNABORTED' || error.message?.includes('timeout')) {
        console.log('⏰ Timesheet API timeout');
      }
      throw new Error('Unable to approve timesheet - service unavailable');
    }
  },

  pushback: async (timesheetId: number, reason: string) => {
    try {
      const response = await api.put(`/timesheets/${timesheetId}/pushback`, null, {
        params: { reason },
      });
      console.log('✅ Timesheet API pushback success:', response.data);
      return response.data;
    } catch (error: any) {
      console.log('🔄 Timesheet API failed, using mock fallback');
      if (error.code === 'ECONNABORTED' || error.message?.includes('timeout')) {
        console.log('⏰ Timesheet API timeout');
      }
      throw new Error('Unable to pushback timesheet - service unavailable');
    }
  },

  getPendingCount: async () => {
    try {
      const response = await api.get('/timesheets/pending/count');
      console.log('✅ Timesheet API getPendingCount success:', response.data);
      return response.data;
    } catch (error: any) {
      console.log('🔄 Timesheet API failed, using mock fallback');
      if (error.code === 'ECONNABORTED' || error.message?.includes('timeout')) {
        console.log('⏰ Timesheet API timeout');
      }
      return { count: 0 };
    }
  },
};

export const contractApi = {
  getAll: async (params?: any) => {
    try {
      console.log('🔒 Enforcing HTTPS for contract API calls');
      const httpsApi = axios.create({
        baseURL: 'https://app-ndkroppj.fly.dev',
        timeout: 10000,
        headers: { 'Content-Type': 'application/json' },
      });
      const token = localStorage.getItem('access_token');
      if (token) {
        httpsApi.defaults.headers.Authorization = `Bearer ${token}`;
      }
      const response = await httpsApi.get('/contracts', { params });
      console.log('✅ Contract API getAll success:', response.data);
      return response.data;
    } catch (error: any) {
      console.log('🔄 Contract API failed, using mock fallback');
      if (error.code === 'ECONNABORTED' || error.message?.includes('timeout')) {
        console.log('⏰ Contract API timeout');
      }
      const { contractStorage } = await import('./contractStorage');
      const records = contractStorage.getAll();
      return records;
    }
  },

  getById: async (contractId: number) => {
    try {
      console.log('🔒 Enforcing HTTPS for contract API calls');
      const httpsApi = axios.create({
        baseURL: 'https://app-ndkroppj.fly.dev',
        timeout: 10000,
        headers: { 'Content-Type': 'application/json' },
      });
      const token = localStorage.getItem('access_token');
      if (token) {
        httpsApi.defaults.headers.Authorization = `Bearer ${token}`;
      }
      const response = await httpsApi.get(`/contracts/${contractId}`);
      console.log('✅ Contract API getById success:', response.data);
      return response.data;
    } catch (error: any) {
      console.log('🔄 Contract API failed, using mock fallback');
      if (error.code === 'ECONNABORTED' || error.message?.includes('timeout')) {
        console.log('⏰ Contract API timeout');
      }
      return null;
    }
  },

  create: async (data: any) => {
    try {
      console.log('🔒 Enforcing HTTPS for contract API calls');
      const httpsApi = axios.create({
        baseURL: 'https://app-ndkroppj.fly.dev',
        timeout: 10000,
        headers: { 'Content-Type': 'application/json' },
      });
      const token = localStorage.getItem('access_token');
      if (token) {
        httpsApi.defaults.headers.Authorization = `Bearer ${token}`;
      }
      const response = await httpsApi.post('/contracts', data);
      console.log('✅ Contract API create success:', response.data);
      return response.data;
    } catch (error: any) {
      console.log('🔄 Contract API failed, using mock fallback');
      if (error.code === 'ECONNABORTED' || error.message?.includes('timeout')) {
        console.log('⏰ Contract API timeout');
      }
      const { contractStorage } = await import('./contractStorage');
      const newRecord = contractStorage.create(data);
      return newRecord;
    }
  },

  update: async (contractId: number, data: any) => {
    try {
      console.log('🔒 Enforcing HTTPS for contract API calls');
      const httpsApi = axios.create({
        baseURL: 'https://app-ndkroppj.fly.dev',
        timeout: 10000,
        headers: { 'Content-Type': 'application/json' },
      });
      const token = localStorage.getItem('access_token');
      if (token) {
        httpsApi.defaults.headers.Authorization = `Bearer ${token}`;
      }
      const response = await httpsApi.put(`/contracts/${contractId}`, data);
      console.log('✅ Contract API update success:', response.data);
      return response.data;
    } catch (error: any) {
      console.log('🔄 Contract API failed, using mock fallback');
      if (error.code === 'ECONNABORTED' || error.message?.includes('timeout')) {
        console.log('⏰ Contract API timeout');
      }
      const { contractStorage } = await import('./contractStorage');
      const updatedRecord = contractStorage.update(contractId, data);
      if (!updatedRecord) {
        throw new Error('Contract not found');
      }
      return updatedRecord;
    }
  },

  approve: async (contractId: number) => {
    try {
      console.log('🔒 Enforcing HTTPS for contract API calls');
      const httpsApi = axios.create({
        baseURL: 'https://app-ndkroppj.fly.dev',
        timeout: 10000,
        headers: { 'Content-Type': 'application/json' },
      });
      const token = localStorage.getItem('access_token');
      if (token) {
        httpsApi.defaults.headers.Authorization = `Bearer ${token}`;
      }
      const response = await httpsApi.put(`/contracts/${contractId}/approve`);
      console.log('✅ Contract API approve success:', response.data);
      return response.data;
    } catch (error: any) {
      console.log('🔄 Contract API failed, using mock fallback');
      if (error.code === 'ECONNABORTED' || error.message?.includes('timeout')) {
        console.log('⏰ Contract API timeout');
      }
      throw new Error('Unable to approve contract - service unavailable');
    }
  },

  reject: async (contractId: number, reason: string) => {
    try {
      const response = await api.put(`/contracts/${contractId}/reject`, { reason });
      console.log('✅ Contract API reject success:', response.data);
      return response.data;
    } catch (error: any) {
      console.log('🔄 Contract API failed, using mock fallback');
      if (error.code === 'ECONNABORTED' || error.message?.includes('timeout')) {
        console.log('⏰ Contract API timeout');
      }
      throw new Error('Unable to reject contract - service unavailable');
    }
  },

  getUnderMargin: async (threshold: number = 20) => {
    try {
      const response = await api.get('/contracts/under-margin', {
        params: { threshold },
      });
      console.log('✅ Contract API getUnderMargin success:', response.data);
      return response.data;
    } catch (error: any) {
      console.log('🔄 Contract API failed, using mock fallback');
      if (error.code === 'ECONNABORTED' || error.message?.includes('timeout')) {
        console.log('⏰ Contract API timeout');
      }
      return [];
    }
  },
};

export const dashboardApi = {
  getStats: async () => {
    try {
      const response = await api.get('/dashboard/stats');
      console.log('✅ Dashboard API getStats success:', response.data);
      return response.data;
    } catch (error: any) {
      console.log('🔄 Dashboard API failed, using mock fallback');
      if (error.code === 'ECONNABORTED' || error.message?.includes('timeout')) {
        console.log('⏰ Dashboard API timeout');
      }
      return {
        totalEmployees: 0,
        activeContracts: 0,
        pendingApprovals: 0,
        expiringDocuments: 0
      };
    }
  },

  getRecentActivity: async (limit: number = 10) => {
    try {
      const response = await api.get('/dashboard/recent-activity', {
        params: { limit },
      });
      console.log('✅ Dashboard API getRecentActivity success:', response.data);
      return response.data;
    } catch (error: any) {
      console.log('🔄 Dashboard API failed, using mock fallback');
      if (error.code === 'ECONNABORTED' || error.message?.includes('timeout')) {
        console.log('⏰ Dashboard API timeout');
      }
      return [];
    }
  },

  getAlerts: async () => {
    try {
      const response = await api.get('/dashboard/alerts');
      console.log('✅ Dashboard API getAlerts success:', response.data);
      return response.data;
    } catch (error: any) {
      console.log('🔄 Dashboard API failed, using mock fallback');
      if (error.code === 'ECONNABORTED' || error.message?.includes('timeout')) {
        console.log('⏰ Dashboard API timeout');
      }
      return [];
    }
  },

  getMetrics: async () => {
    try {
      const response = await api.get('/dashboard/metrics');
      console.log('✅ Dashboard API getMetrics success:', response.data);
      return response.data;
    } catch (error: any) {
      console.log('🔄 Dashboard API failed, using mock fallback');
      if (error.code === 'ECONNABORTED' || error.message?.includes('timeout')) {
        console.log('⏰ Dashboard API timeout');
      }
      return {
        revenue: 0,
        utilization: 0,
        satisfaction: 0
      };
    }
  },
};

export const dropdownApi = {
  getCategories: async () => {
    try {
      const response = await api.get('/dropdown-manager/categories');
      console.log('✅ Dropdown API getCategories success:', response.data);
      return response.data;
    } catch (error: any) {
      console.log('🔄 Dropdown API failed, using mock fallback');
      if (error.code === 'ECONNABORTED' || error.message?.includes('timeout')) {
        console.log('⏰ Dropdown API timeout');
      }
      return [];
    }
  },

  getOptions: async (category: string) => {
    try {
      const response = await api.get(`/dropdown-manager/${category}`);
      console.log('✅ Dropdown API getOptions success:', response.data);
      return response.data;
    } catch (error: any) {
      console.log('🔄 Dropdown API failed, using mock fallback');
      if (error.code === 'ECONNABORTED' || error.message?.includes('timeout')) {
        console.log('⏰ Dropdown API timeout');
      }
      return [];
    }
  },

  addOption: async (category: string, value: string) => {
    try {
      const response = await api.post(`/dropdown-manager/${category}`, null, {
        params: { value },
      });
      console.log('✅ Dropdown API addOption success:', response.data);
      return response.data;
    } catch (error: any) {
      console.log('🔄 Dropdown API failed, using mock fallback');
      if (error.code === 'ECONNABORTED' || error.message?.includes('timeout')) {
        console.log('⏰ Dropdown API timeout');
      }
      throw new Error('Unable to add dropdown option - service unavailable');
    }
  },

  getSuggestions: async (category: string, query: string, limit: number = 5) => {
    try {
      const response = await api.get(`/dropdown-manager/${category}/suggestions`, {
        params: { query, limit },
      });
      console.log('✅ Dropdown API getSuggestions success:', response.data);
      return response.data;
    } catch (error: any) {
      console.log('🔄 Dropdown API failed, using mock fallback');
      if (error.code === 'ECONNABORTED' || error.message?.includes('timeout')) {
        console.log('⏰ Dropdown API timeout');
      }
      return [];
    }
  },
};

export const consultantRecordApi = {
  getAll: async (params?: any) => {
    try {
      const response = await api.get('/consultant-records/', { params });
      console.log('✅ Consultant API getAll success:', response.data);
      return response.data;
    } catch (error: any) {
      console.log('🔄 Consultant API failed, using mock fallback');
      if (error.code === 'ECONNABORTED' || error.message?.includes('timeout')) {
        console.log('⏰ Consultant API timeout');
      }
      const { consultantStorage } = await import('./consultantStorage');
      const records = consultantStorage.getAll();
      return records;
    }
  },

  getById: async (recordId: number) => {
    try {
      const response = await api.get(`/consultant-records/${recordId}`);
      console.log('✅ Consultant API getById success:', response.data);
      return response.data;
    } catch (error: any) {
      console.log('🔄 Consultant API failed, using mock fallback');
      if (error.code === 'ECONNABORTED' || error.message?.includes('timeout')) {
        console.log('⏰ Consultant API timeout');
      }
      const { consultantStorage } = await import('./consultantStorage');
      const record = consultantStorage.getById(recordId);
      return record;
    }
  },

  create: async (data: any) => {
    try {
      const response = await api.post('/consultant-records/', data);
      console.log('✅ Consultant API create success:', response.data);
      return response.data;
    } catch (error: any) {
      console.log('🔄 Consultant API failed, using mock fallback');
      if (error.code === 'ECONNABORTED' || error.message?.includes('timeout')) {
        console.log('⏰ Consultant API timeout');
      }
      const { consultantStorage } = await import('./consultantStorage');
      const newRecord = consultantStorage.create(data);
      return newRecord;
    }
  },

  update: async (recordId: number, data: any) => {
    try {
      const response = await api.put(`/consultant-records/${recordId}`, data);
      console.log('✅ Consultant API update success:', response.data);
      return response.data;
    } catch (error: any) {
      console.log('🔄 Consultant API failed, using mock fallback');
      if (error.code === 'ECONNABORTED' || error.message?.includes('timeout')) {
        console.log('⏰ Consultant API timeout');
      }
      const { consultantStorage } = await import('./consultantStorage');
      const updatedRecord = consultantStorage.update(recordId, data);
      if (!updatedRecord) {
        throw new Error('Consultant record not found');
      }
      return updatedRecord;
    }
  },

  delete: async (recordId: number) => {
    try {
      const response = await api.delete(`/consultant-records/${recordId}`);
      console.log('✅ Consultant API delete success:', response.data);
      return response.data;
    } catch (error: any) {
      console.log('🔄 Consultant API failed, using mock fallback');
      if (error.code === 'ECONNABORTED' || error.message?.includes('timeout')) {
        console.log('⏰ Consultant API timeout');
      }
      const { consultantStorage } = await import('./consultantStorage');
      const success = consultantStorage.delete(recordId);
      if (!success) {
        throw new Error('Consultant record not found');
      }
      return { success: true };
    }
  },

  getStats: async () => {
    try {
      const response = await api.get('/consultant-records/stats/summary');
      console.log('✅ Consultant stats API success:', response.data);
      return response.data;
    } catch (error: any) {
      console.log('🔄 Consultant stats API failed, using mock data');
      if (error.code === 'ECONNABORTED' || error.message?.includes('timeout')) {
        console.log('⏰ Consultant stats API timeout');
      }
      return {
        total: 0,
        active: 0,
        inactive: 0
      };
    }
  },
};

export const userApi = {
  getAll: async () => {
    await new Promise(resolve => setTimeout(resolve, 500));
    const { userStorage } = await import('./userStorage');
    const users = userStorage.getAll();
    return { data: users.map(({ password, ...user }) => user) };
  },

  getById: async (userId: string) => {
    await new Promise(resolve => setTimeout(resolve, 300));
    const { userStorage } = await import('./userStorage');
    const users = userStorage.getAll();
    const user = users.find(u => u.id === userId);
    if (!user) throw new Error('User not found');
    const { password, ...userWithoutPassword } = user;
    return { data: userWithoutPassword };
  },

  create: async (data: any) => {
    await new Promise(resolve => setTimeout(resolve, 800));
    const { userStorage } = await import('./userStorage');
    const newUser = userStorage.create(data);
    const { password, ...userWithoutPassword } = newUser;
    return { data: userWithoutPassword };
  },

  update: async (userId: string, data: any) => {
    await new Promise(resolve => setTimeout(resolve, 600));
    const { userStorage } = await import('./userStorage');
    const updatedUser = userStorage.update(userId, data);
    if (!updatedUser) throw new Error('User not found');
    const { password, ...userWithoutPassword } = updatedUser;
    return { data: userWithoutPassword };
  },

  delete: async (userId: string) => {
    await new Promise(resolve => setTimeout(resolve, 400));
    const { userStorage } = await import('./userStorage');
    const success = userStorage.delete(userId);
    if (!success) throw new Error('User not found');
    return { data: { success: true } };
  },

  updateRole: async (userId: string, role: string) => {
    return userApi.update(userId, { role });
  },

  resetPassword: async (userId: string, newPassword: string) => {
    return userApi.update(userId, { password: newPassword });
  },
};

export default api;
