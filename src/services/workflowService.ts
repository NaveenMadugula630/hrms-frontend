import { dataConsistencyService } from './dataConsistencyService';

export type EmploymentType = 'W2' | 'C2C' | '1099';
export type WorkflowStatus = 'draft' | 'in_progress' | 'pending_approval' | 'completed' | 'active';

export interface WorkflowState {
  employeeId: string;
  employmentType: EmploymentType;
  currentStatus: WorkflowStatus;
  moduleStates: {
    sales: WorkflowStatus;
    hr: WorkflowStatus;
    contracts: WorkflowStatus;
    immigration: WorkflowStatus;
    timesheets: WorkflowStatus;
    financials: WorkflowStatus;
    compliance: WorkflowStatus;
    spoc: WorkflowStatus;
    ceo: WorkflowStatus;
  };
  createdAt: string;
  updatedAt: string;
}

class WorkflowService {
  private readonly WORKFLOW_STATES_KEY = 'hrms_workflow_states';

  getWorkflowStates(): WorkflowState[] {
    const stored = localStorage.getItem(this.WORKFLOW_STATES_KEY);
    return stored ? JSON.parse(stored) : [];
  }

  private saveWorkflowStates(states: WorkflowState[]): void {
    localStorage.setItem(this.WORKFLOW_STATES_KEY, JSON.stringify(states));
  }

  createWorkflowState(employeeId: string, employmentType: EmploymentType): WorkflowState {
    const states = this.getWorkflowStates();
    
    const newState: WorkflowState = {
      employeeId,
      employmentType,
      currentStatus: 'in_progress',
      moduleStates: {
        sales: 'completed',
        hr: employmentType === 'W2' ? 'in_progress' : 'completed',
        contracts: 'in_progress',
        immigration: 'in_progress',
        timesheets: 'draft',
        financials: 'draft',
        compliance: 'draft',
        spoc: 'in_progress',
        ceo: 'pending_approval'
      },
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    states.push(newState);
    this.saveWorkflowStates(states);
    return newState;
  }

  updateModuleStatus(employeeId: string, module: keyof WorkflowState['moduleStates'], status: WorkflowStatus): boolean {
    const states = this.getWorkflowStates();
    const stateIndex = states.findIndex(s => s.employeeId === employeeId);
    
    if (stateIndex === -1) return false;

    states[stateIndex].moduleStates[module] = status;
    states[stateIndex].updatedAt = new Date().toISOString();
    
    this.updateOverallStatus(states[stateIndex]);
    this.saveWorkflowStates(states);
    return true;
  }

  private updateOverallStatus(state: WorkflowState): void {
    const { moduleStates, employmentType } = state;
    
    if (employmentType === 'W2') {
      if (moduleStates.hr === 'completed' && 
          moduleStates.contracts === 'completed' && 
          moduleStates.immigration === 'completed' &&
          moduleStates.ceo === 'completed') {
        state.currentStatus = 'completed';
        moduleStates.timesheets = 'in_progress';
        moduleStates.financials = 'in_progress';
        moduleStates.compliance = 'in_progress';
      } else if (moduleStates.hr === 'in_progress' || 
                 moduleStates.contracts === 'in_progress' || 
                 moduleStates.immigration === 'in_progress') {
        state.currentStatus = 'in_progress';
      }
    } else {
      if (moduleStates.contracts === 'completed' && 
          moduleStates.ceo === 'completed') {
        state.currentStatus = 'completed';
        moduleStates.timesheets = 'in_progress';
        moduleStates.financials = 'in_progress';
        moduleStates.compliance = 'in_progress';
      } else if (moduleStates.contracts === 'in_progress' || 
                 moduleStates.ceo === 'pending_approval') {
        state.currentStatus = 'in_progress';
      }
    }
  }

  getModuleVisibility(employeeId: string, module: string): boolean {
    const workflowState = this.getWorkflowState(employeeId);
    if (!workflowState) return true;
    
    const { employmentType, moduleStates } = workflowState;
    
    if (['dashboard', 'sales', 'spoc', 'ceo'].includes(module)) {
      return true;
    }
    
    if (employmentType === 'W2') {
      switch (module) {
        case 'onboarding':
        case 'contracts':
        case 'immigration':
          return true;
        case 'timesheets':
        case 'financials':
        case 'compliance':
          return moduleStates.hr === 'completed' && 
                 moduleStates.contracts === 'completed' && 
                 moduleStates.immigration === 'completed' &&
                 moduleStates.ceo === 'completed';
        default:
          return true;
      }
    } else {
      switch (module) {
        case 'onboarding':
          return false;
        case 'contracts':
        case 'immigration':
          return true;
        case 'timesheets':
        case 'financials':
        case 'compliance':
          return moduleStates.contracts === 'completed' && 
                 moduleStates.ceo === 'completed';
        default:
          return true;
      }
    }
  }

  getWorkflowState(employeeId: string): WorkflowState | null {
    const states = this.getWorkflowStates();
    return states.find(s => s.employeeId === employeeId) || null;
  }

  triggerCrossModuleCreation(employeeData: any): void {
    const { employee_id, employment_type } = employeeData;
    
    if (!employee_id || !employment_type) return;

    this.createWorkflowState(employee_id, employment_type);

    dataConsistencyService.createOrUpdateMasterRecord({
      employeeId: employee_id,
      firstName: employeeData.first_name || employeeData.candidate_name?.split(' ')[0] || '',
      lastName: employeeData.last_name || employeeData.candidate_name?.split(' ').slice(1).join(' ') || '',
      email: employeeData.email || employeeData.candidate_email || '',
      module: 'sales',
      recordId: Date.now().toString()
    });

    if (employment_type !== 'W2') {
      this.updateModuleStatus(employee_id, 'hr', 'completed');
    }

    this.createRelatedRecords(employeeData);
    
    console.log(`✅ Workflow created for ${employment_type} employee ${employee_id} with ${employment_type === 'W2' ? 'PARALLEL' : 'DIRECT'} processing enabled`);
  }

  private async createRelatedRecords(employeeData: any): Promise<void> {
    const { employee_id, employment_type } = employeeData;

    try {
      const contractData = {
        contract_number: `CNT-${Date.now()}`,
        candidate_name: employeeData.candidate_name || `${employeeData.first_name} ${employeeData.last_name}`,
        candidate_email: employeeData.candidate_email || employeeData.email,
        job_title: employeeData.job_title || employeeData.position,
        client_name: employeeData.client_name,
        pay_rate: employeeData.pay_rate || 0,
        bill_rate: employeeData.bill_rate || 0,
        start_date: employeeData.start_date || new Date().toISOString().split('T')[0],
        status: 'draft',
        location: employeeData.work_location || employeeData.location,
        employment_type
      };

      const { contractStorage } = await import('./contractStorage');
      const { immigrationStorage } = await import('./immigrationStorage');
      const { onboardingStorage } = await import('./onboardingStorage');

      const immigrationData = {
        employee_id,
        visa_type: employeeData.immigration_status || 'H1B',
        visa_status: 'pending',
        compliance_status: 'pending_review',
        notes: 'Auto-created from sales workflow - PARALLEL processing enabled for W2',
        employment_type
      };

      if (employment_type === 'W2') {
        console.log(`🔄 Creating PARALLEL records for W2 employee ${employee_id}`);
        
        const onboardingData = {
          employee_id,
          first_name: employeeData.first_name || employeeData.candidate_name?.split(' ')[0] || '',
          last_name: employeeData.last_name || employeeData.candidate_name?.split(' ').slice(1).join(' ') || '',
          email: employeeData.email || employeeData.candidate_email || '',
          phone: employeeData.phone || '',
          address: employeeData.address || '',
          emergency_contact: '',
          emergency_phone: '',
          recruiter_name: employeeData.recruiter_name || '',
          team_lead: employeeData.team_lead || '',
          department: employeeData.department || '',
          position: employeeData.position || employeeData.job_title || '',
          client_name: employeeData.client_name,
          project_name: employeeData.project_name || '',
          account_manager: employeeData.account_manager || '',
          immigration_status: employeeData.immigration_status || 'H1B',
          work_location: employeeData.work_location || employeeData.location || '',
          employment_type,
          bill_rate: employeeData.bill_rate || 0,
          pay_rate: employeeData.pay_rate || 0,
          start_date: employeeData.start_date || new Date().toISOString().split('T')[0],
          status: 'draft'
        };

        await Promise.all([
          contractStorage.create(contractData),
          immigrationStorage.create(immigrationData),
          onboardingStorage.create({ ...onboardingData, status: 'draft' } as any)
        ]);
        
        dataConsistencyService.linkRecordToEmployee(employee_id, 'contracts', Date.now().toString());
        dataConsistencyService.linkRecordToEmployee(employee_id, 'immigration', Date.now().toString());
        dataConsistencyService.linkRecordToEmployee(employee_id, 'onboarding', Date.now().toString());
        
        console.log(`✅ PARALLEL record creation completed for W2 employee ${employee_id}`);
      } else {
        console.log(`🔄 Creating DIRECT records for ${employment_type} employee ${employee_id}`);
        
        await Promise.all([
          contractStorage.create(contractData),
          immigrationStorage.create(immigrationData)
        ]);
        
        dataConsistencyService.linkRecordToEmployee(employee_id, 'contracts', Date.now().toString());
        dataConsistencyService.linkRecordToEmployee(employee_id, 'immigration', Date.now().toString());
        
        console.log(`✅ DIRECT record creation completed for ${employment_type} employee ${employee_id}`);
      }

    } catch (error) {
      console.error('Failed to create related records:', error);
    }
  }
}

export const workflowService = new WorkflowService();
export default workflowService;
