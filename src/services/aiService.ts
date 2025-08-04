import { User } from '../types';

export interface EmployeeMatch {
  employee: User;
  confidence: number;
  matchReason: string;
}

export interface PredictiveInsight {
  type: 'warning' | 'suggestion' | 'prediction';
  title: string;
  description: string;
  confidence: number;
  actionable: boolean;
  suggestedActions?: string[];
}

export interface WorkflowStep {
  id: string;
  title: string;
  description: string;
  estimatedDuration: number;
  dependencies: string[];
  priority: 'high' | 'medium' | 'low';
}

export interface SmartSuggestion {
  field: string;
  value: string;
  confidence: number;
  reason: string;
}

export interface DataInconsistency {
  employeeId: string;
  module: string;
  field: string;
  currentValue: any;
  suggestedValue: any;
  confidence: number;
}

class AIService {
  // private employeeCache: Map<string, User> = new Map();
  // private behaviorPatterns: Map<string, any> = new Map();

  async findEmployeeMatches(partialData: {
    name?: string;
    email?: string;
    employeeId?: string;
  }): Promise<EmployeeMatch[]> {
    const { userStorage } = await import('./userStorage');
    const allUsers = userStorage.getAll();
    const matches: EmployeeMatch[] = [];

    for (const user of allUsers) {
      let confidence = 0;
      let matchReasons: string[] = [];

      if (partialData.employeeId && user.username === partialData.employeeId) {
        confidence += 0.9;
        matchReasons.push('Employee ID match');
      }

      if (partialData.email && user.email.toLowerCase() === partialData.email.toLowerCase()) {
        confidence += 0.8;
        matchReasons.push('Email match');
      }

      if (partialData.name) {
        const fullName = `${user.first_name} ${user.last_name}`.toLowerCase();
        const searchName = partialData.name.toLowerCase();
        
        if (fullName.includes(searchName) || searchName.includes(fullName)) {
          confidence += 0.6;
          matchReasons.push('Name similarity');
        }

        const nameParts = searchName.split(' ');
        const userNameParts = [user.first_name.toLowerCase(), user.last_name.toLowerCase()];
        
        for (const part of nameParts) {
          if (userNameParts.some(userPart => userPart.includes(part) || part.includes(userPart))) {
            confidence += 0.3;
            matchReasons.push('Partial name match');
          }
        }
      }

      if (confidence > 0.3) {
        matches.push({
          employee: user,
          confidence: Math.min(confidence, 1.0),
          matchReason: matchReasons.join(', ')
        });
      }
    }

    return matches.sort((a, b) => b.confidence - a.confidence).slice(0, 5);
  }

  async getFieldSuggestions(
    _module: string,
    field: string,
    context: Record<string, any>
  ): Promise<SmartSuggestion[]> {
    const suggestions: SmartSuggestion[] = [];

    if (field === 'department' && context.role) {
      const roleDepartmentMap: Record<string, string[]> = {
        'hr': ['Human Resources', 'People Operations'],
        'sales': ['Sales', 'Business Development'],
        'accounts': ['Finance', 'Accounting'],
        'spoc': ['Operations', 'Project Management'],
        'recruiter': ['Talent Acquisition', 'Human Resources']
      };

      const depts = roleDepartmentMap[context.role] || [];
      depts.forEach((dept, index) => {
        suggestions.push({
          field,
          value: dept,
          confidence: 0.8 - (index * 0.1),
          reason: `Common department for ${context.role} role`
        });
      });
    }

    if (field === 'email' && context.first_name && context.last_name) {
      const domains = ['@tekgence.com', '@company.com'];
      domains.forEach((domain, index) => {
        const email = `${context.first_name.toLowerCase()}.${context.last_name.toLowerCase()}${domain}`;
        suggestions.push({
          field,
          value: email,
          confidence: 0.9 - (index * 0.1),
          reason: 'Standard email format'
        });
      });
    }

    if (field === 'start_date' && !context.start_date) {
      const nextMonday = this.getNextMonday();
      suggestions.push({
        field,
        value: nextMonday.toISOString().split('T')[0],
        confidence: 0.7,
        reason: 'Most employees start on Mondays'
      });
    }

    return suggestions.sort((a, b) => b.confidence - a.confidence);
  }

  async predictNextSteps(employeeData: any, currentModule: string): Promise<WorkflowStep[]> {
    const steps: WorkflowStep[] = [];

    if (currentModule === 'onboarding' && employeeData.status === 'completed') {
      if (employeeData.immigration_status && employeeData.immigration_status !== 'US Citizen') {
        steps.push({
          id: 'create_immigration',
          title: 'Create Immigration Record',
          description: 'Set up visa tracking and compliance monitoring',
          estimatedDuration: 15,
          dependencies: [],
          priority: 'high'
        });
      }

      steps.push({
        id: 'setup_timesheet',
        title: 'Setup Timesheet Template',
        description: 'Initialize monthly timesheet tracking',
        estimatedDuration: 10,
        dependencies: [],
        priority: 'medium'
      });

      if (employeeData.client_name) {
        steps.push({
          id: 'create_contract',
          title: 'Generate Contract',
          description: 'Create client contract based on onboarding details',
          estimatedDuration: 30,
          dependencies: ['create_immigration'],
          priority: 'high'
        });
      }
    }

    return steps.sort((a, b) => {
      const priorityOrder = { high: 3, medium: 2, low: 1 };
      return priorityOrder[b.priority] - priorityOrder[a.priority];
    });
  }

  async detectInconsistencies(): Promise<DataInconsistency[]> {
    const inconsistencies: DataInconsistency[] = [];
    
    
    return inconsistencies;
  }

  async generateInsights(userRole: string, moduleData: any[]): Promise<PredictiveInsight[]> {
    const insights: PredictiveInsight[] = [];

    if (moduleData.some(item => item.expiration_date)) {
      const expiringItems = moduleData.filter(item => {
        if (!item.expiration_date) return false;
        const expiry = new Date(item.expiration_date);
        const thirtyDaysFromNow = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
        return expiry <= thirtyDaysFromNow;
      });

      if (expiringItems.length > 0) {
        insights.push({
          type: 'warning',
          title: 'Visa Expirations Approaching',
          description: `${expiringItems.length} visa(s) expiring within 30 days`,
          confidence: 0.95,
          actionable: true,
          suggestedActions: ['Review renewal requirements', 'Contact immigration attorney', 'Notify affected employees']
        });
      }
    }

    if (userRole === 'hr' || userRole === 'spoc') {
      const pendingOnboarding = moduleData.filter(item => item.status === 'pending' || item.status === 'in_progress');
      if (pendingOnboarding.length > 5) {
        insights.push({
          type: 'suggestion',
          title: 'Onboarding Bottleneck Detected',
          description: `${pendingOnboarding.length} employees pending onboarding completion`,
          confidence: 0.8,
          actionable: true,
          suggestedActions: ['Prioritize pending cases', 'Assign additional resources', 'Review process efficiency']
        });
      }
    }

    return insights;
  }

  async getAutoCompleteOptions(
    field: string,
    query: string,
    _context: Record<string, any>
  ): Promise<string[]> {
    const fieldSuggestions: Record<string, string[]> = {
      'client_name': ['Microsoft', 'Google', 'Amazon', 'Apple', 'Meta'],
      'position': ['Software Engineer', 'Senior Developer', 'Project Manager', 'Business Analyst', 'QA Engineer'],
      'department': ['Engineering', 'Sales', 'Marketing', 'HR', 'Finance', 'Operations'],
      'work_location': ['Remote', 'On-site', 'Hybrid', 'New York', 'San Francisco', 'Austin'],
      'visa_type': ['H1B', 'L1', 'F1', 'Green Card', 'TN', 'O1'],
      'sponsor_company': ['Tekgence Inc', 'Client Company', 'Consulting Firm']
    };

    const suggestions = fieldSuggestions[field] || [];
    
    if (query) {
      return suggestions.filter(option => 
        option.toLowerCase().includes(query.toLowerCase())
      ).slice(0, 5);
    }

    return suggestions.slice(0, 5);
  }

  private getNextMonday(): Date {
    const today = new Date();
    const daysUntilMonday = (8 - today.getDay()) % 7;
    const nextMonday = new Date(today);
    nextMonday.setDate(today.getDate() + daysUntilMonday);
    return nextMonday;
  }

  async getContextualHelp(
    currentModule: string,
    _currentPage?: string,
    _userRole?: string,
    _contextData?: any
  ): Promise<{ title: string; content: string; actions?: string[] }> {
    const helpContent: Record<string, any> = {
      'onboarding': {
        title: 'Employee Onboarding Guide',
        content: 'Complete all required fields to onboard a new employee. Required documents include I-9, W-4, and emergency contact information.',
        actions: ['View checklist', 'Download forms', 'Contact HR']
      },
      'immigration': {
        title: 'Immigration Tracking',
        content: 'Track visa status and expiration dates. Set up alerts for renewals and compliance monitoring.',
        actions: ['Check expiration alerts', 'View compliance status', 'Contact immigration attorney']
      },
      'timesheets': {
        title: 'Timesheet Management',
        content: 'Submit monthly timesheets with billable and non-billable hours. Include supporting documentation.',
        actions: ['View submission guidelines', 'Download template', 'Contact manager']
      }
    };

    return helpContent[currentModule] || {
      title: 'Help',
      content: 'Contact support for assistance with this feature.',
      actions: ['Contact support']
    };
  }

  async searchEmployees(query: string): Promise<any[]> {
    const { userStorage } = await import('./userStorage');
    const allUsers = userStorage.getAll();
    const results: any[] = [];

    for (const user of allUsers) {
      let confidence = 0;
      const lowerQuery = query.toLowerCase();

      if (user.first_name?.toLowerCase().includes(lowerQuery) || 
          user.last_name?.toLowerCase().includes(lowerQuery)) {
        confidence += 0.8;
      }

      if (user.email?.toLowerCase().includes(lowerQuery)) {
        confidence += 0.9;
      }

      if (user.username?.toLowerCase().includes(lowerQuery)) {
        confidence += 1.0;
      }

      if (confidence > 0.3) {
        results.push({
          id: user.id,
          data: user,
          module: 'users',
          confidence,
          matchType: confidence > 0.8 ? 'exact' : confidence > 0.6 ? 'fuzzy' : 'partial'
        });
      }
    }

    return results.sort((a, b) => b.confidence - a.confidence).slice(0, 10);
  }

  async getSearchSuggestions(query: string): Promise<string[]> {
    const suggestions = [
      `Find employee "${query}"`,
      `Search by email "${query}"`,
      `Look for "${query}" in all modules`,
      `Show records containing "${query}"`
    ];

    return suggestions.slice(0, 4);
  }
}

export const aiService = new AIService();
export default aiService;
