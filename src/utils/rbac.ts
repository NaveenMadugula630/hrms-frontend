export interface UserRole {
  role: 'super_admin' | 'ceo' | 'accounts' | 'spoc' | 'recruiter' | 'hr' | 'sales' | 'admin' | 'employee';
}

export interface User extends UserRole {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
}

export const ROLE_PERMISSIONS = {
  super_admin: {
    modules: ['authentication', 'onboarding', 'immigration', 'timesheets', 'contracts', 'ceo_approvals', 'spoc', 'financials', 'compliance', 'dashboard', 'dropdown_manager', 'consultant_records', 'reports', 'settings'],
    permissions: ['create', 'read', 'update', 'delete', 'approve', 'manage_users', 'manage_settings']
  },
  ceo: {
    modules: ['dashboard', 'contracts', 'ceo_approvals', 'financials', 'compliance', 'immigration', 'consultant_records', 'reports'],
    permissions: ['read', 'update', 'approve', 'override', 'view_all']
  },
  accounts: {
    modules: ['dashboard', 'financials', 'consultant_records'],
    permissions: ['read', 'update_financials', 'manage_rates', 'manage_incentives', 'update_margins']
  },
  spoc: {
    modules: ['dashboard', 'onboarding', 'spoc', 'financials'],
    permissions: ['read', 'update', 'assign_tasks', 'update_overhead']
  },
  recruiter: {
    modules: ['dashboard', 'onboarding', 'timesheets'],
    permissions: ['read', 'view_status']
  },
  hr: {
    modules: ['dashboard', 'onboarding', 'immigration', 'compliance', 'consultant_records'],
    permissions: ['read', 'update', 'create', 'manage_compliance', 'manage_immigration']
  },
  sales: {
    modules: ['dashboard', 'contracts', 'timesheets', 'consultant_records'],
    permissions: ['read', 'create', 'update_own', 'submit_timesheets']
  },
  admin: {
    modules: ['authentication', 'onboarding', 'immigration', 'timesheets', 'contracts', 'ceo_approvals', 'spoc', 'financials', 'compliance', 'dashboard', 'dropdown_manager', 'consultant_records', 'reports', 'settings'],
    permissions: ['create', 'read', 'update', 'delete', 'approve', 'manage_users', 'manage_settings']
  },
  employee: {
    modules: ['dashboard', 'timesheets'],
    permissions: ['read', 'update_own', 'submit_timesheets']
  }
};

export const FIELD_PERMISSIONS: Record<string, string[]> = {
  additional_overhead: ['spoc', 'ceo', 'super_admin', 'admin'],
  incentive_percentage: ['ceo', 'accounts', 'super_admin', 'admin'],
  pay_rate: [],
  bill_rate: [],
  immigration_expiry: ['ceo', 'hr', 'super_admin', 'admin'],
  compliance_documents: ['ceo', 'hr', 'super_admin', 'admin'],
  approve_reject: ['ceo', 'super_admin', 'admin'],
  margin_completed: ['accounts', 'ceo', 'super_admin', 'admin'],
  margin_in_process: ['accounts', 'sales', 'ceo', 'super_admin', 'admin'],
  overhead_w2: ['accounts', 'ceo', 'super_admin', 'admin'],
  addon_oh: ['accounts', 'ceo', 'super_admin', 'admin'],
  start_date: ['sales', 'hr', 'super_admin', 'admin'],
  end_date: ['sales', 'hr', 'super_admin', 'admin'],
  consultant_bill_rate: ['sales', 'accounts', 'ceo', 'super_admin', 'admin'],
  consultant_pay_rate: ['sales', 'accounts', 'ceo', 'super_admin', 'admin']
};

export const MODULE_ROLE_ACCESS = {
  authentication: ['super_admin', 'admin'],
  onboarding: ['spoc', 'hr', 'recruiter', 'super_admin', 'admin'],
  immigration: ['hr', 'super_admin', 'admin'],
  timesheets: ['sales', 'recruiter', 'employee', 'super_admin', 'admin'],
  contracts: ['sales', 'ceo', 'super_admin', 'admin'],
  sales: ['sales', 'super_admin', 'admin'],
  consultant_records: ['sales', 'hr', 'accounts', 'ceo', 'super_admin', 'admin'],
  ceo_approvals: ['ceo', 'super_admin', 'admin'],
  spoc: ['super_admin', 'spoc', 'admin'],
  financials: ['accounts', 'ceo', 'spoc', 'super_admin', 'admin'],
  compliance: ['hr', 'ceo', 'super_admin', 'admin'],
  dashboard: ['super_admin', 'ceo', 'accounts', 'spoc', 'recruiter', 'hr', 'sales', 'admin', 'employee'],
  dropdown_manager: ['super_admin', 'admin'],
  settings: ['super_admin', 'admin']
};

export const MODULE_EDIT_PERMISSIONS = {
  onboarding: ['spoc', 'hr', 'super_admin', 'admin'],
  immigration: ['hr', 'super_admin', 'admin'],
  timesheets: ['sales', 'recruiter', 'employee', 'super_admin', 'admin'],
  contracts: ['sales', 'super_admin', 'admin'],
  sales: ['sales', 'super_admin', 'admin'],
  consultant_records: ['sales', 'hr', 'super_admin', 'admin'],
  ceo_approvals: ['ceo', 'super_admin', 'admin'],
  spoc: ['spoc', 'super_admin', 'admin'],
  financials: ['accounts', 'ceo', 'spoc', 'super_admin', 'admin'],
  compliance: ['hr', 'ceo', 'super_admin', 'admin']
};

export function hasModuleAccess(userRole: string, module: string): boolean {
  const allowedRoles = MODULE_ROLE_ACCESS[module as keyof typeof MODULE_ROLE_ACCESS];
  return allowedRoles ? allowedRoles.includes(userRole) : false;
}

export function canEditModule(userRole: string, module: string): boolean {
  const allowedRoles = MODULE_EDIT_PERMISSIONS[module as keyof typeof MODULE_EDIT_PERMISSIONS];
  return allowedRoles ? allowedRoles.includes(userRole) : false;
}

export function canEditField(userRole: string, fieldName: string): boolean {
  const allowedRoles = FIELD_PERMISSIONS[fieldName as keyof typeof FIELD_PERMISSIONS];
  return allowedRoles ? allowedRoles.includes(userRole) : false;
}

export function hasPermission(userRole: string, permission: string): boolean {
  const rolePermissions = ROLE_PERMISSIONS[userRole as keyof typeof ROLE_PERMISSIONS];
  return rolePermissions ? rolePermissions.permissions.includes(permission) : false;
}

export function getModulesForRole(userRole: string): string[] {
  const rolePermissions = ROLE_PERMISSIONS[userRole as keyof typeof ROLE_PERMISSIONS];
  return rolePermissions ? rolePermissions.modules : [];
}

export function canApprove(userRole: string): boolean {
  return ['ceo', 'super_admin', 'admin'].includes(userRole);
}

export function canManageUsers(userRole: string): boolean {
  return ['super_admin', 'admin'].includes(userRole);
}

export function canViewFinancials(userRole: string): boolean {
  return ['accounts', 'ceo', 'spoc', 'super_admin', 'admin'].includes(userRole);
}

export function canEditFinancials(userRole: string): boolean {
  return ['accounts', 'ceo', 'spoc', 'super_admin', 'admin'].includes(userRole);
}

export function canManageCompliance(userRole: string): boolean {
  return ['hr', 'ceo', 'super_admin', 'admin'].includes(userRole);
}

export function canManageImmigration(userRole: string): boolean {
  return ['hr', 'super_admin', 'admin'].includes(userRole);
}

export function isReadOnlyForModule(userRole: string, module: string): boolean {
  return hasModuleAccess(userRole, module) && !canEditModule(userRole, module);
}

export function getFieldAccessLevel(userRole: string, fieldName: string): 'edit' | 'readonly' | 'hidden' {
  if (canEditField(userRole, fieldName)) {
    return 'edit';
  }
  
  if (hasModuleAccess(userRole, 'financials') && ['pay_rate', 'bill_rate'].includes(fieldName)) {
    return 'readonly';
  }
  
  if (hasModuleAccess(userRole, 'immigration') && fieldName === 'immigration_expiry') {
    return canEditField(userRole, fieldName) ? 'edit' : 'readonly';
  }
  
  if (hasModuleAccess(userRole, 'compliance') && fieldName === 'compliance_documents') {
    return canEditField(userRole, fieldName) ? 'edit' : 'readonly';
  }
  
  return 'hidden';
}
