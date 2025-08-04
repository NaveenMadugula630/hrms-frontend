// import { User } from '../types';
import { userStorage } from './userStorage';

export interface EmployeeMasterRecord {
  id: string;
  employeeId: string;
  firstName: string;
  lastName: string;
  email: string;
  username: string;
  linkedRecords: {
    onboarding?: string[];
    immigration?: string[];
    contracts?: string[];
    timesheets?: string[];
    consultant?: string[];
  };
  createdAt: string;
  updatedAt: string;
}

export interface DataInconsistency {
  employeeId: string;
  module: string;
  field: string;
  currentValue: any;
  suggestedValue: any;
  confidence: number;
  reason: string;
}

export interface ConflictResolution {
  employeeId: string;
  conflicts: DataInconsistency[];
  recommendedAction: 'merge' | 'update' | 'manual_review';
  confidence: number;
}

class DataConsistencyService {
  private readonly MASTER_RECORDS_KEY = 'hrms_employee_master_records';

  getMasterRecords(): EmployeeMasterRecord[] {
    const stored = localStorage.getItem(this.MASTER_RECORDS_KEY);
    if (!stored) {
      return this.initializeMasterRecords();
    }
    return JSON.parse(stored);
  }

  initializeMasterRecords(): EmployeeMasterRecord[] {
    const users = userStorage.getAll();
    const masterRecords: EmployeeMasterRecord[] = users.map(user => ({
      id: user.id,
      employeeId: user.username,
      firstName: user.first_name,
      lastName: user.last_name,
      email: user.email,
      username: user.username,
      linkedRecords: {},
      createdAt: user.created_at,
      updatedAt: new Date().toISOString()
    }));

    this.saveMasterRecords(masterRecords);
    return masterRecords;
  }

  private saveMasterRecords(records: EmployeeMasterRecord[]): void {
    localStorage.setItem(this.MASTER_RECORDS_KEY, JSON.stringify(records));
  }

  findEmployeeByPartialData(partialData: {
    name?: string;
    email?: string;
    employeeId?: string;
  }): EmployeeMasterRecord[] {
    const records = this.getMasterRecords();
    const matches: Array<{ record: EmployeeMasterRecord; confidence: number }> = [];

    for (const record of records) {
      let confidence = 0;

      if (partialData.employeeId && record.employeeId === partialData.employeeId) {
        confidence += 0.9;
      }

      if (partialData.email && record.email.toLowerCase() === partialData.email.toLowerCase()) {
        confidence += 0.8;
      }

      if (partialData.name) {
        const fullName = `${record.firstName} ${record.lastName}`.toLowerCase();
        const searchName = partialData.name.toLowerCase();
        
        if (fullName.includes(searchName) || searchName.includes(fullName)) {
          confidence += 0.6;
        }

        const nameParts = searchName.split(' ');
        const recordNameParts = [record.firstName.toLowerCase(), record.lastName.toLowerCase()];
        
        for (const part of nameParts) {
          if (recordNameParts.some(recordPart => recordPart.includes(part) || part.includes(recordPart))) {
            confidence += 0.3;
          }
        }
      }

      if (confidence > 0.3) {
        matches.push({ record, confidence: Math.min(confidence, 1.0) });
      }
    }

    return matches
      .sort((a, b) => b.confidence - a.confidence)
      .slice(0, 5)
      .map(match => match.record);
  }

  createOrUpdateMasterRecord(data: {
    employeeId: string;
    firstName: string;
    lastName: string;
    email: string;
    module: string;
    recordId: string;
  }): EmployeeMasterRecord {
    const records = this.getMasterRecords();
    let existingRecord = records.find(r => 
      r.employeeId === data.employeeId || 
      r.email.toLowerCase() === data.email.toLowerCase()
    );

    if (existingRecord) {
      existingRecord.firstName = data.firstName;
      existingRecord.lastName = data.lastName;
      existingRecord.email = data.email;
      existingRecord.updatedAt = new Date().toISOString();
      
      if (!existingRecord.linkedRecords[data.module as keyof typeof existingRecord.linkedRecords]) {
        existingRecord.linkedRecords[data.module as keyof typeof existingRecord.linkedRecords] = [];
      }
      
      const moduleRecords = existingRecord.linkedRecords[data.module as keyof typeof existingRecord.linkedRecords] as string[];
      if (!moduleRecords.includes(data.recordId)) {
        moduleRecords.push(data.recordId);
      }
    } else {
      existingRecord = {
        id: Date.now().toString(),
        employeeId: data.employeeId,
        firstName: data.firstName,
        lastName: data.lastName,
        email: data.email,
        username: data.employeeId,
        linkedRecords: {
          [data.module]: [data.recordId]
        },
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      records.push(existingRecord);
    }

    this.saveMasterRecords(records);
    return existingRecord;
  }

  detectInconsistencies(): DataInconsistency[] {
    const records = this.getMasterRecords();
    const inconsistencies: DataInconsistency[] = [];

    for (const record of records) {
      const linkedModules = Object.keys(record.linkedRecords);
      
      for (const module of linkedModules) {
        const moduleRecords = record.linkedRecords[module as keyof typeof record.linkedRecords] || [];
        
        if (moduleRecords.length > 1) {
          inconsistencies.push({
            employeeId: record.employeeId,
            module,
            field: 'duplicate_records',
            currentValue: moduleRecords.length,
            suggestedValue: 1,
            confidence: 0.9,
            reason: `Multiple ${module} records found for same employee`
          });
        }
      }
    }

    return inconsistencies;
  }

  suggestConflictResolution(inconsistency: DataInconsistency): { action: string; suggestedData: any; confidence: number } {
    return {
      action: 'merge',
      suggestedData: {
        employeeId: inconsistency.employeeId,
        field: inconsistency.field,
        value: inconsistency.suggestedValue
      },
      confidence: inconsistency.confidence
    };
  }

  linkRecordToEmployee(employeeId: string, module: string, recordId: string): boolean {
    const records = this.getMasterRecords();
    const record = records.find(r => r.employeeId === employeeId);
    
    if (!record) {
      return false;
    }

    if (!record.linkedRecords[module as keyof typeof record.linkedRecords]) {
      record.linkedRecords[module as keyof typeof record.linkedRecords] = [];
    }

    const moduleRecords = record.linkedRecords[module as keyof typeof record.linkedRecords] as string[];
    if (!moduleRecords.includes(recordId)) {
      moduleRecords.push(recordId);
      record.updatedAt = new Date().toISOString();
      this.saveMasterRecords(records);
      return true;
    }

    return false;
  }

  getEmployeeLinkedRecords(employeeId: string): EmployeeMasterRecord['linkedRecords'] | null {
    const records = this.getMasterRecords();
    const record = records.find(r => r.employeeId === employeeId);
    return record ? record.linkedRecords : null;
  }

  synchronizeEmployeeData(employeeId: string, updatedData: Partial<EmployeeMasterRecord>): boolean {
    const records = this.getMasterRecords();
    const recordIndex = records.findIndex(r => r.employeeId === employeeId);
    
    if (recordIndex === -1) {
      return false;
    }

    records[recordIndex] = {
      ...records[recordIndex],
      ...updatedData,
      updatedAt: new Date().toISOString()
    };

    this.saveMasterRecords(records);
    return true;
  }
}

export const dataConsistencyService = new DataConsistencyService();
export default dataConsistencyService;
