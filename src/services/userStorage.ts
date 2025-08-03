import { User } from '../types';

const USERS_STORAGE_KEY = 'hrms_users';

export interface StoredUser extends User {
  password?: string;
}

const defaultUsers: StoredUser[] = [
  {
    id: '1',
    username: 'superadmin',
    email: 'superadmin@tekgence.com',
    first_name: 'Super',
    last_name: 'Admin',
    role: 'super_admin',
    created_at: new Date().toISOString(),
    password: 'superadmin123'
  },
  {
    id: '2',
    username: 'ceo',
    email: 'ceo@tekgence.com',
    first_name: 'Chief',
    last_name: 'Executive',
    role: 'ceo',
    created_at: new Date().toISOString(),
    password: 'ceo'
  },
  {
    id: '3',
    username: 'admin',
    email: 'admin@tekgence.com',
    first_name: 'System',
    last_name: 'Administrator',
    role: 'admin',
    created_at: new Date().toISOString(),
    password: 'admin'
  },
  {
    id: '4',
    username: 'hr',
    email: 'hr@tekgence.com',
    first_name: 'Human',
    last_name: 'Resources',
    role: 'hr',
    created_at: new Date().toISOString(),
    password: 'hr'
  },
  {
    id: '5',
    username: 'sales',
    email: 'sales@tekgence.com',
    first_name: 'Sales',
    last_name: 'Manager',
    role: 'sales',
    created_at: new Date().toISOString(),
    password: 'sales123'
  },
  {
    id: '6',
    username: 'accounts',
    email: 'accounts@tekgence.com',
    first_name: 'Finance',
    last_name: 'Manager',
    role: 'accounts',
    created_at: new Date().toISOString(),
    password: 'accounts123'
  },
  {
    id: '7',
    username: 'spoc',
    email: 'spoc@tekgence.com',
    first_name: 'SPOC',
    last_name: 'Manager',
    role: 'spoc',
    created_at: new Date().toISOString(),
    password: 'spoc123'
  },
  {
    id: '8',
    username: 'recruiter',
    email: 'recruiter@tekgence.com',
    first_name: 'Talent',
    last_name: 'Recruiter',
    role: 'recruiter',
    created_at: new Date().toISOString(),
    password: 'recruiter123'
  }
];

export const userStorage = {
  getAll: (): StoredUser[] => {
    const stored = localStorage.getItem(USERS_STORAGE_KEY);
    if (!stored) {
      localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(defaultUsers));
      return defaultUsers;
    }
    return JSON.parse(stored);
  },

  create: (userData: Omit<StoredUser, 'id' | 'created_at'>): StoredUser => {
    const users = userStorage.getAll();
    const newUser: StoredUser = {
      ...userData,
      id: Date.now().toString(),
      created_at: new Date().toISOString()
    };
    users.push(newUser);
    localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
    return newUser;
  },

  update: (id: string, userData: Partial<StoredUser>): StoredUser | null => {
    const users = userStorage.getAll();
    const index = users.findIndex(u => u.id === id);
    if (index === -1) return null;
    
    users[index] = { ...users[index], ...userData };
    localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
    return users[index];
  },

  delete: (id: string): boolean => {
    const users = userStorage.getAll();
    const filteredUsers = users.filter(u => u.id !== id);
    if (filteredUsers.length === users.length) return false;
    
    localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(filteredUsers));
    return true;
  },

  findByCredentials: (username: string, password: string): StoredUser | null => {
    const users = userStorage.getAll();
    return users.find(u => u.username === username && u.password === password) || null;
  }
};
