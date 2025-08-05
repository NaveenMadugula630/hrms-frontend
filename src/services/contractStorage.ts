interface ContractRecord {
  id: number;
  contract_number: string;
  candidate_name: string;
  candidate_email: string;
  job_title: string;
  client_name: string;
  pay_rate: number;
  bill_rate: number;
  contract_type: string;
  start_date: string;
  end_date: string;
  location: string;
  status: string;
  created_at: string;
  updated_at: string;
}

class ContractStorage {
  private storageKey = 'hrms_contract_records';

  getAll(): ContractRecord[] {
    const stored = localStorage.getItem(this.storageKey);
    if (!stored) {
      const defaultRecords = this.getDefaultRecords();
      this.saveAll(defaultRecords);
      return defaultRecords;
    }
    return JSON.parse(stored);
  }

  getById(id: number): ContractRecord | null {
    const records = this.getAll();
    return records.find(record => record.id === id) || null;
  }

  create(data: Partial<ContractRecord>): ContractRecord {
    const records = this.getAll();
    const newRecord: ContractRecord = {
      id: Date.now(),
      contract_number: data.contract_number || `CON-${Date.now()}`,
      candidate_name: data.candidate_name || '',
      candidate_email: data.candidate_email || '',
      job_title: data.job_title || '',
      client_name: data.client_name || '',
      pay_rate: data.pay_rate || 0,
      bill_rate: data.bill_rate || 0,
      contract_type: data.contract_type || 'Full Time',
      start_date: data.start_date || '',
      end_date: data.end_date || '',
      location: data.location || '',
      status: data.status || 'draft',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    
    records.push(newRecord);
    this.saveAll(records);
    return newRecord;
  }

  update(id: number, data: Partial<ContractRecord>): ContractRecord | null {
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

  private saveAll(records: ContractRecord[]): void {
    localStorage.setItem(this.storageKey, JSON.stringify(records));
  }

  private getDefaultRecords(): ContractRecord[] {
    return [
      {
        id: 1,
        contract_number: 'CON-2024-001',
        candidate_name: 'John Smith',
        candidate_email: 'john.smith@example.com',
        job_title: 'Senior Software Engineer',
        client_name: 'TechCorp',
        pay_rate: 35,
        bill_rate: 45,
        contract_type: 'Full Time',
        start_date: '2024-01-15',
        end_date: '2025-01-15',
        location: 'Remote',
        status: 'active',
        created_at: '2024-01-10T10:00:00Z',
        updated_at: '2024-01-10T10:00:00Z',
      },
      {
        id: 2,
        contract_number: 'CON-2024-002',
        candidate_name: 'Jane Doe',
        candidate_email: 'jane.doe@example.com',
        job_title: 'Data Analyst',
        client_name: 'GlobalTech Inc',
        pay_rate: 28,
        bill_rate: 38,
        contract_type: 'Contract',
        start_date: '2024-02-01',
        end_date: '2024-08-01',
        location: 'Hybrid',
        status: 'pending',
        created_at: '2024-01-25T14:30:00Z',
        updated_at: '2024-01-25T14:30:00Z',
      },
      {
        id: 3,
        contract_number: 'CON-2024-003',
        candidate_name: 'Mike Johnson',
        candidate_email: 'mike.johnson@example.com',
        job_title: 'DevOps Engineer',
        client_name: 'DataSystems Corp',
        pay_rate: 40,
        bill_rate: 55,
        contract_type: 'Full Time',
        start_date: '2024-03-01',
        end_date: '2025-03-01',
        location: 'On-site',
        status: 'active',
        created_at: '2024-02-20T09:15:00Z',
        updated_at: '2024-02-20T09:15:00Z',
      },
    ];
  }
}

export const contractStorage = new ContractStorage();
