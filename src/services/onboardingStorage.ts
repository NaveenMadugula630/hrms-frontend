import { EmployeeOnboarding } from '../types';

const ONBOARDING_STORAGE_KEY = 'hrms_onboarding_records';

export interface StoredOnboardingRecord extends EmployeeOnboarding {
  id: number;
}

const defaultRecords: StoredOnboardingRecord[] = [];

export const onboardingStorage = {
  getAll: (): StoredOnboardingRecord[] => {
    const stored = localStorage.getItem(ONBOARDING_STORAGE_KEY);
    if (!stored) {
      localStorage.setItem(ONBOARDING_STORAGE_KEY, JSON.stringify(defaultRecords));
      return defaultRecords;
    }
    return JSON.parse(stored);
  },

  create: (data: Omit<StoredOnboardingRecord, 'id' | 'created_at' | 'updated_at'>): StoredOnboardingRecord => {
    const records = onboardingStorage.getAll();
    const newRecord: StoredOnboardingRecord = {
      ...data,
      id: Date.now(),
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      checklist_completed: data.checklist_completed || {
        personal_info_completed: false,
        equipment_assigned: false,
        spoc_assigned_completed: false,
        system_access_completed: false,
        orientation_completed: false,
        immigration_setup_completed: false,
        contract_setup_completed: false,
        financial_setup_completed: false,
      }
    };
    records.push(newRecord);
    localStorage.setItem(ONBOARDING_STORAGE_KEY, JSON.stringify(records));
    console.log('✅ Onboarding record created:', newRecord);
    return newRecord;
  },

  getById: (employeeId: string): StoredOnboardingRecord | null => {
    const records = onboardingStorage.getAll();
    return records.find(r => r.employee_id === employeeId) || null;
  },

  update: (employeeId: string, data: Partial<StoredOnboardingRecord>): StoredOnboardingRecord | null => {
    const records = onboardingStorage.getAll();
    const index = records.findIndex(r => r.employee_id === employeeId);
    if (index === -1) return null;
    
    records[index] = { 
      ...records[index], 
      ...data, 
      updated_at: new Date().toISOString() 
    };
    localStorage.setItem(ONBOARDING_STORAGE_KEY, JSON.stringify(records));
    console.log('✅ Onboarding record updated:', records[index]);
    return records[index];
  },

  updateStatus: (employeeId: string, status: string): StoredOnboardingRecord | null => {
    return onboardingStorage.update(employeeId, { onboarding_status: status as any });
  },

  delete: (employeeId: string): boolean => {
    const records = onboardingStorage.getAll();
    const filteredRecords = records.filter(r => r.employee_id !== employeeId);
    if (filteredRecords.length === records.length) return false;
    
    localStorage.setItem(ONBOARDING_STORAGE_KEY, JSON.stringify(filteredRecords));
    console.log('✅ Onboarding record deleted:', employeeId);
    return true;
  }
};
