export interface OnboardingFormData {
  employee_id: string;
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  address: string;
  emergency_contact: string;
  emergency_phone: string;
  recruiter_name: string;
  team_lead: string;
  department: string;
  position: string;
  client_name: string;
  project_name: string;
  account_manager: string;
  immigration_status: string;
  work_location: string;
  employment_type: string;
  bill_rate: number;
  pay_rate: number;
  start_date: string;
  equipment_assigned: string[];
  status?: string;
  onboarding_status?: string;
}
