import axios from 'axios';
import { LoginRequest, LoginResponse, User } from '../types';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'https://app-ndkroppj.fly.dev';

const api = axios.create({
  baseURL: API_BASE_URL,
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
      return response.data;
    } catch (error) {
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
    const response = await api.post('/auth/register', userData);
    return response.data;
  },

  getCurrentUser: async (): Promise<User> => {
    const response = await api.get('/auth/me');
    return response.data;
  },
};

export const onboardingApi = {
  getAll: async (params?: any) => {
    try {
      const response = await api.get('/onboarding/', { params });
      return response.data;
    } catch (error) {
      console.log('🔄 Onboarding API failed, using mock storage');
      const { onboardingStorage } = await import('./onboardingStorage');
      return onboardingStorage.getAll();
    }
  },

  getById: async (employeeId: string) => {
    try {
      const response = await api.get(`/onboarding/${employeeId}`);
      return response.data;
    } catch (error) {
      console.log('🔄 Onboarding API failed, using mock storage');
      const { onboardingStorage } = await import('./onboardingStorage');
      return onboardingStorage.getById(employeeId);
    }
  },

  create: async (data: any) => {
    try {
      const response = await api.post('/onboarding/', data);
      console.log('✅ Onboarding API create success:', response.data);
      return response.data;
    } catch (error) {
      console.log('🔄 Onboarding API failed, using mock storage');
      const { onboardingStorage } = await import('./onboardingStorage');
      return onboardingStorage.create(data);
    }
  },

  updateStatus: async (employeeId: string, status: string) => {
    try {
      const response = await api.put(`/onboarding/${employeeId}/status`, null, {
        params: { status },
      });
      console.log('✅ Onboarding status update success:', response.data);
      return response.data;
    } catch (error) {
      console.log('🔄 Onboarding API failed, using mock storage');
      const { onboardingStorage } = await import('./onboardingStorage');
      return onboardingStorage.updateStatus(employeeId, status);
    }
  },

  updateChecklist: async (employeeId: string, checklist: any) => {
    try {
      const response = await api.put(`/onboarding/${employeeId}/checklist`, checklist);
      console.log('✅ Onboarding checklist update success:', response.data);
      return response.data;
    } catch (error) {
      console.log('🔄 Onboarding API failed, using mock storage');
      const { onboardingStorage } = await import('./onboardingStorage');
      return onboardingStorage.update(employeeId, { checklist_completed: checklist });
    }
  },
};

export const immigrationApi = {
  getAll: async (params?: any) => {
    const response = await api.get('/immigration', { params });
    return response.data;
  },

  getById: async (immigrationId: number) => {
    const response = await api.get(`/immigration/record/${immigrationId}`);
    return response.data;
  },

  getByEmployee: async (employeeId: string) => {
    const response = await api.get(`/immigration/${employeeId}`);
    return response.data;
  },

  create: async (data: any) => {
    const response = await api.post('/immigration', data);
    return response.data;
  },

  update: async (immigrationId: number, data: any) => {
    const response = await api.put(`/immigration/${immigrationId}`, data);
    return response.data;
  },

  updateStatus: async (immigrationId: number, visaStatus: string) => {
    const response = await api.put(`/immigration/${immigrationId}/status`, null, {
      params: { visa_status: visaStatus },
    });
    return response.data;
  },

  getExpiringAlerts: async (days: number = 30) => {
    const response = await api.get('/immigration/alerts/expiring', {
      params: { days },
    });
    return response.data;
  },
};

export const timesheetApi = {
  getAll: async (params?: any) => {
    const response = await api.get('/timesheets', { params });
    return response.data;
  },

  getById: async (timesheetId: number) => {
    const response = await api.get(`/timesheets/${timesheetId}`);
    return response.data;
  },

  create: async (data: any) => {
    const response = await api.post('/timesheets', data);
    return response.data;
  },

  update: async (timesheetId: number, data: any) => {
    const response = await api.put(`/timesheets/${timesheetId}`, data);
    return response.data;
  },

  submit: async (timesheetId: number) => {
    const response = await api.put(`/timesheets/${timesheetId}/submit`);
    return response.data;
  },

  approve: async (timesheetId: number) => {
    const response = await api.put(`/timesheets/${timesheetId}/approve`);
    return response.data;
  },

  pushback: async (timesheetId: number, reason: string) => {
    const response = await api.put(`/timesheets/${timesheetId}/pushback`, null, {
      params: { reason },
    });
    return response.data;
  },

  getPendingCount: async () => {
    const response = await api.get('/timesheets/pending/count');
    return response.data;
  },
};

export const contractApi = {
  getAll: async (params?: any) => {
    const response = await api.get('/contracts', { params });
    return response.data;
  },

  getById: async (contractId: number) => {
    const response = await api.get(`/contracts/${contractId}`);
    return response.data;
  },

  create: async (data: any) => {
    const response = await api.post('/contracts', data);
    return response.data;
  },

  update: async (contractId: number, data: any) => {
    const response = await api.put(`/contracts/${contractId}`, data);
    return response.data;
  },

  approve: async (contractId: number) => {
    const response = await api.put(`/contracts/${contractId}/approve`);
    return response.data;
  },

  reject: async (contractId: number, reason: string) => {
    const response = await api.put(`/contracts/${contractId}/reject`, { reason });
    return response.data;
  },

  getUnderMargin: async (threshold: number = 20) => {
    const response = await api.get('/contracts/under-margin', {
      params: { threshold },
    });
    return response.data;
  },
};

export const dashboardApi = {
  getStats: async () => {
    const response = await api.get('/dashboard/stats');
    return response.data;
  },

  getRecentActivity: async (limit: number = 10) => {
    const response = await api.get('/dashboard/recent-activity', {
      params: { limit },
    });
    return response.data;
  },

  getAlerts: async () => {
    const response = await api.get('/dashboard/alerts');
    return response.data;
  },

  getMetrics: async () => {
    const response = await api.get('/dashboard/metrics');
    return response.data;
  },
};

export const dropdownApi = {
  getCategories: async () => {
    const response = await api.get('/dropdown-manager/categories');
    return response.data;
  },

  getOptions: async (category: string) => {
    const response = await api.get(`/dropdown-manager/${category}`);
    return response.data;
  },

  addOption: async (category: string, value: string) => {
    const response = await api.post(`/dropdown-manager/${category}`, null, {
      params: { value },
    });
    return response.data;
  },

  getSuggestions: async (category: string, query: string, limit: number = 5) => {
    const response = await api.get(`/dropdown-manager/${category}/suggestions`, {
      params: { query, limit },
    });
    return response.data;
  },
};

export const consultantRecordApi = {
  getAll: async (params?: any) => {
    try {
      const response = await api.get('/consultant-records/', { params });
      return response.data;
    } catch (error) {
      console.log('🔄 Consultant API failed, using mock storage');
      const { consultantStorage } = await import('./consultantStorage');
      return consultantStorage.getAll();
    }
  },

  getById: async (recordId: number) => {
    try {
      const response = await api.get(`/consultant-records/${recordId}`);
      return response.data;
    } catch (error) {
      console.log('🔄 Consultant API failed, using mock storage');
      const { consultantStorage } = await import('./consultantStorage');
      return consultantStorage.getById(recordId);
    }
  },

  create: async (data: any) => {
    try {
      const response = await api.post('/consultant-records/', data);
      console.log('✅ Consultant API create success:', response.data);
      return response.data;
    } catch (error) {
      console.log('🔄 Consultant API failed, using mock storage');
      const { consultantStorage } = await import('./consultantStorage');
      return consultantStorage.create(data);
    }
  },

  update: async (recordId: number, data: any) => {
    try {
      const response = await api.put(`/consultant-records/${recordId}`, data);
      console.log('✅ Consultant API update success:', response.data);
      return response.data;
    } catch (error) {
      console.log('🔄 Consultant API failed, using mock storage');
      const { consultantStorage } = await import('./consultantStorage');
      return consultantStorage.update(recordId, data);
    }
  },

  delete: async (recordId: number) => {
    try {
      const response = await api.delete(`/consultant-records/${recordId}`);
      console.log('✅ Consultant API delete success:', response.data);
      return response.data;
    } catch (error) {
      console.log('🔄 Consultant API failed, using mock storage');
      const { consultantStorage } = await import('./consultantStorage');
      return consultantStorage.delete(recordId);
    }
  },

  getStats: async () => {
    try {
      const response = await api.get('/consultant-records/stats/summary');
      return response.data;
    } catch (error) {
      console.log('🔄 Consultant stats API failed, using mock data');
      const { consultantStorage } = await import('./consultantStorage');
      const records = consultantStorage.getAll();
      return {
        total: records.length,
        active: records.filter(r => r.active).length,
        inactive: records.filter(r => !r.active).length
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
