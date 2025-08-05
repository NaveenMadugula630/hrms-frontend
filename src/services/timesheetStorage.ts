interface TimesheetRecord {
  id: number;
  employee_id: string;
  employee_name: string;
  month: string;
  total_hours: number;
  billable_hours: number;
  overtime_hours: number;
  status: string;
  submitted_date: string;
  approved_date?: string;
  created_at: string;
  updated_at: string;
}

class TimesheetStorage {
  private storageKey = 'hrms_timesheet_records';

  getAll(): TimesheetRecord[] {
    const stored = localStorage.getItem(this.storageKey);
    if (!stored) {
      const defaultRecords = this.getDefaultRecords();
      this.saveAll(defaultRecords);
      return defaultRecords;
    }
    return JSON.parse(stored);
  }

  getById(id: number): TimesheetRecord | null {
    const records = this.getAll();
    return records.find(record => record.id === id) || null;
  }

  create(data: Partial<TimesheetRecord>): TimesheetRecord {
    const records = this.getAll();
    const newRecord: TimesheetRecord = {
      id: Date.now(),
      employee_id: data.employee_id || '',
      employee_name: data.employee_name || '',
      month: data.month || '',
      total_hours: data.total_hours || 0,
      billable_hours: data.billable_hours || 0,
      overtime_hours: data.overtime_hours || 0,
      status: data.status || 'draft',
      submitted_date: data.submitted_date || '',
      approved_date: data.approved_date || undefined,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    
    records.push(newRecord);
    this.saveAll(records);
    return newRecord;
  }

  update(id: number, data: Partial<TimesheetRecord>): TimesheetRecord | null {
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

  private saveAll(records: TimesheetRecord[]): void {
    localStorage.setItem(this.storageKey, JSON.stringify(records));
  }

  private getDefaultRecords(): TimesheetRecord[] {
    return [
      {
        id: 1,
        employee_id: 'EMP001',
        employee_name: 'John Smith',
        month: '2024-07',
        total_hours: 160,
        billable_hours: 160,
        overtime_hours: 0,
        status: 'approved',
        submitted_date: '2024-07-31T23:59:00Z',
        approved_date: '2024-08-01T10:00:00Z',
        created_at: '2024-07-31T23:59:00Z',
        updated_at: '2024-08-01T10:00:00Z',
      },
      {
        id: 2,
        employee_id: 'EMP002',
        employee_name: 'Jane Doe',
        month: '2024-07',
        total_hours: 168,
        billable_hours: 160,
        overtime_hours: 8,
        status: 'submitted',
        submitted_date: '2024-07-31T23:59:00Z',
        created_at: '2024-07-31T23:59:00Z',
        updated_at: '2024-07-31T23:59:00Z',
      },
      {
        id: 3,
        employee_id: 'EMP003',
        employee_name: 'Mike Johnson',
        month: '2024-07',
        total_hours: 152,
        billable_hours: 152,
        overtime_hours: 0,
        status: 'draft',
        submitted_date: '',
        created_at: '2024-07-30T18:00:00Z',
        updated_at: '2024-07-30T18:00:00Z',
      },
    ];
  }
}

export const timesheetStorage = new TimesheetStorage();
