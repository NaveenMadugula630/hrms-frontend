export interface User {
  id: string;
  username: string;
  email: string;
  role: 'super_admin' | 'ceo' | 'accounts' | 'spoc' | 'recruiter' | 'hr' | 'sales' | 'admin' | 'employee';
  first_name: string;
  last_name: string;
  employee_id?: string;
  created_at: string;
}

export type WorkflowStatus = 'draft' | 'in_progress' | 'completed' | 'pending_approval' | 'approved' | 'rejected' | 'onboarding_done' | 'receipt_received' | 'authorization_received';

export interface EmployeeOnboarding {
  id: number;
  employee_id: string;
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  address: string;
  emergency_contact: string;
  emergency_phone: string;
  position: string;
  department: string;
  client_name: string;
  project_name: string;
  account_manager: string;
  immigration_status: string;
  work_location: string;
  employment_type: string;
  bill_rate: number;
  pay_rate: number;
  start_date: string;
  recruiter_name: string;
  team_lead: string;
  onboarding_status: 'pending' | 'in_progress' | 'completed';
  spoc_assigned?: string;
  status?: string;
  checklist_completed: {
    personal_info: boolean;
    equipment_assigned: boolean;
    spoc_assigned: boolean;
    system_access: boolean;
    orientation_completed: boolean;
    immigration_setup: boolean;
    contract_setup: boolean;
    financial_setup: boolean;
  };
  created_at: string;
  updated_at: string;
}

export interface Immigration {
  id: number;
  employee_id: string;
  visa_type: string;
  visa_status: 'active' | 'expired' | 'pending' | 'rejected';
  issue_date: string;
  expiration_date: string;
  compliance_status: 'compliant' | 'pending_review' | 'non_compliant';
  document_path?: string;
  alert_sent: boolean;
  created_at: string;
  updated_at: string;
}

export interface Timesheet {
  id: number;
  employee_id: string;
  month: string;
  total_hours: number;
  billable_hours: number;
  non_billable_hours: number;
  overtime_hours: number;
  status: 'draft' | 'submitted' | 'approved' | 'rejected' | 'pushback';
  file_path?: string;
  submitted_at?: string;
  approved_at?: string;
  approved_by?: string;
  pushback_reason?: string;
  rejection_reason?: string;
  created_at: string;
  updated_at: string;
}

export interface Contract {
  id: number;
  contract_number: string;
  candidate_name: string;
  job_title: string;
  client_name: string;
  pay_rate: number;
  bill_rate: number;
  margin_percentage: number;
  start_date: string;
  end_date: string;
  status: 'draft' | 'pending_approval' | 'approved' | 'rejected' | 'active' | 'completed';
  contract_type: 'full_time' | 'contract' | 'part_time';
  attachments?: string[];
  approved_by?: string;
  approved_at?: string;
  rejection_reason?: string;
  created_at: string;
  updated_at: string;
}

export interface CEOApproval {
  id: number;
  item_type: 'contract' | 'timesheet' | 'incentive';
  item_id: number;
  status: 'pending' | 'approved' | 'rejected';
  decision_date?: string;
  comments?: string;
  created_at: string;
}

export interface Financial {
  id: number;
  contract_id: number;
  employee_id: string;
  pay_rate: number;
  bill_rate: number;
  margin: number;
  margin_percentage: number;
  incentive_amount: number;
  incentive_type?: string;
  incentive_status: 'pending' | 'approved' | 'rejected';
  payment_terms: string;
  invoice_frequency: string;
  under_margin_flag: boolean;
  created_at: string;
  updated_at: string;
}

export interface Compliance {
  id: number;
  document_type: 'NDA' | 'MSA' | 'SOW' | 'Policy';
  document_name: string;
  version: string;
  client_name?: string;
  employee_id?: string;
  file_path: string;
  status: 'active' | 'expired' | 'pending_renewal';
  expiration_date?: string;
  alert_sent: boolean;
  created_by: string;
  created_at: string;
  updated_at: string;
}

export interface DashboardStats {
  total_employees: number;
  pending_onboarding: number;
  pending_approvals: number;
  expiring_visas: number;
  pending_timesheets: number;
  active_contracts: number;
  compliance_alerts: number;
}

export interface DropdownOption {
  id: number;
  category: string;
  value: string;
  usage_count: number;
  created_by: string;
  created_at: string;
  last_used: string;
}

export interface ApiResponse<T> {
  data?: T;
  message?: string;
  error?: string;
}

export interface LoginRequest {
  username: string;
  password: string;
}

export interface LoginResponse {
  access_token: string;
  token_type: string;
  user: User;
}
