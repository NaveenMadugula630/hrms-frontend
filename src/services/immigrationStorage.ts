interface ImmigrationRecord {
  id: number;
  employee_id: string;
  visa_type: string;
  visa_number: string;
  issue_date: string;
  expiration_date: string;
  sponsor_company: string;
  compliance_status: string;
  documents?: string[];
  created_at: string;
  updated_at: string;
}

class ImmigrationStorage {
  private storageKey = 'hrms_immigration_records';

  getAll(): ImmigrationRecord[] {
    const stored = localStorage.getItem(this.storageKey);
    if (!stored) {
      const defaultRecords = this.getDefaultRecords();
      this.saveAll(defaultRecords);
      return defaultRecords;
    }
    return JSON.parse(stored);
  }

  getById(id: number): ImmigrationRecord | null {
    const records = this.getAll();
    return records.find(record => record.id === id) || null;
  }

  create(data: Partial<ImmigrationRecord>): ImmigrationRecord {
    const records = this.getAll();
    const newRecord: ImmigrationRecord = {
      id: Date.now(),
      employee_id: data.employee_id || '',
      visa_type: data.visa_type || '',
      visa_number: data.visa_number || '',
      issue_date: data.issue_date || '',
      expiration_date: data.expiration_date || '',
      sponsor_company: data.sponsor_company || '',
      compliance_status: data.compliance_status || 'pending',
      documents: data.documents || [],
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    
    records.push(newRecord);
    this.saveAll(records);
    return newRecord;
  }

  update(id: number, data: Partial<ImmigrationRecord>): ImmigrationRecord | null {
    const records = this.getAll();
    const index = records.findIndex(record => record.id === id);
    
    if (index === -1) {
      return null;
    }
    
    records[index] = {
      ...records[index],
      ...data,
      updated_at: new Date().toISOString(),
    };
    
    this.saveAll(records);
    return records[index];
  }

  delete(id: number): boolean {
    const records = this.getAll();
    const filteredRecords = records.filter(record => record.id !== id);
    
    if (filteredRecords.length === records.length) {
      return false;
    }
    
    this.saveAll(filteredRecords);
    return true;
  }

  private saveAll(records: ImmigrationRecord[]): void {
    localStorage.setItem(this.storageKey, JSON.stringify(records));
  }

  private getDefaultRecords(): ImmigrationRecord[] {
    return [
      {
        id: 1,
        employee_id: 'EMP001',
        visa_type: 'H1B',
        visa_number: 'H1B123456789',
        issue_date: '2023-01-15',
        expiration_date: '2026-01-15',
        sponsor_company: 'TechCorp Solutions',
        compliance_status: 'active',
        documents: ['passport.pdf', 'visa.pdf'],
        created_at: '2023-01-15T10:00:00Z',
        updated_at: '2023-01-15T10:00:00Z',
      },
      {
        id: 2,
        employee_id: 'EMP002',
        visa_type: 'L1',
        visa_number: 'L1987654321',
        issue_date: '2023-03-20',
        expiration_date: '2025-03-20',
        sponsor_company: 'GlobalTech Inc',
        compliance_status: 'expiring_soon',
        documents: ['passport.pdf', 'visa.pdf', 'i94.pdf'],
        created_at: '2023-03-20T14:30:00Z',
        updated_at: '2023-03-20T14:30:00Z',
      },
      {
        id: 3,
        employee_id: 'EMP003',
        visa_type: 'Green Card',
        visa_number: 'GC456789123',
        issue_date: '2022-06-10',
        expiration_date: '2032-06-10',
        sponsor_company: 'DataSystems Corp',
        compliance_status: 'active',
        documents: ['green_card.pdf'],
        created_at: '2022-06-10T09:15:00Z',
        updated_at: '2022-06-10T09:15:00Z',
      },
    ];
  }
}

export const immigrationStorage = new ImmigrationStorage();
