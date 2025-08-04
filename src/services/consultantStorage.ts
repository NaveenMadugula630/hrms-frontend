interface ConsultantRecord {
  id: number;
  consultant_name: string;
  role: string;
  type: string;
  active: boolean;
  customer: string;
  end_client: string;
  start_date: string;
  end_date: string;
  account_manager: string;
  recruiter: string;
  team_lead: string;
  customer_poc: string;
  customer_poc_location: string;
  bill_rate: number;
  pay_rate: number;
  overhead_w2: number;
  addon_oh: number;
  margin: number;
  margin_in_process: number;
  margin_completed: number;
  created_by: string;
  created_at: string;
  updated_at: string;
}

const CONSULTANT_STORAGE_KEY = 'hrms_consultant_records';

export const consultantStorage = {
  getAll: (): ConsultantRecord[] => {
    const stored = localStorage.getItem(CONSULTANT_STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
  },

  create: (data: Omit<ConsultantRecord, 'id' | 'created_at' | 'updated_at'>): ConsultantRecord => {
    const records = consultantStorage.getAll();
    const newRecord: ConsultantRecord = {
      ...data,
      id: Date.now(),
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
    records.push(newRecord);
    localStorage.setItem(CONSULTANT_STORAGE_KEY, JSON.stringify(records));
    console.log('✅ Consultant record created:', newRecord);
    return newRecord;
  },

  getById: (id: number): ConsultantRecord | null => {
    const records = consultantStorage.getAll();
    return records.find(r => r.id === id) || null;
  },

  update: (id: number, data: Partial<ConsultantRecord>): ConsultantRecord | null => {
    const records = consultantStorage.getAll();
    const index = records.findIndex(r => r.id === id);
    if (index === -1) return null;
    
    records[index] = { 
      ...records[index], 
      ...data, 
      updated_at: new Date().toISOString() 
    };
    localStorage.setItem(CONSULTANT_STORAGE_KEY, JSON.stringify(records));
    console.log('✅ Consultant record updated:', records[index]);
    return records[index];
  },

  delete: (id: number): boolean => {
    const records = consultantStorage.getAll();
    const filteredRecords = records.filter(r => r.id !== id);
    if (filteredRecords.length === records.length) return false;
    
    localStorage.setItem(CONSULTANT_STORAGE_KEY, JSON.stringify(filteredRecords));
    console.log('✅ Consultant record deleted:', id);
    return true;
  }
};
