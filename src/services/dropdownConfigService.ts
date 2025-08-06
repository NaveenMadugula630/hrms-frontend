export interface DropdownConfig {
  [key: string]: string[];
}

export const STANDARDIZED_DROPDOWN_OPTIONS: DropdownConfig = {
  visa_type: ['H1B', 'L1', 'F1', 'Green Card', 'TN', 'O1', 'E3', 'J1', 'B1/B2'],
  visa_status: ['Active', 'Expired', 'Pending', 'Rejected', 'Under Review'],
  immigration_status: ['US Citizen', 'Green Card Holder', 'H1B', 'L1', 'F1', 'TN', 'O1', 'Other'],
  sponsor_company: ['Tekgence Inc', 'Client Company', 'Consulting Firm', 'Direct Employer'],
  
  recruiter: ['John Smith', 'Sarah Johnson', 'Mike Davis', 'Lisa Chen', 'David Wilson'],
  team_lead: ['Alex Rodriguez', 'Emily Brown', 'Chris Taylor', 'Amanda White', 'Ryan Garcia'],
  account_manager: ['Jennifer Lee', 'Michael Johnson', 'Sarah Davis', 'Kevin Chen', 'Laura Wilson'],
  customer: ['Microsoft', 'Google', 'Amazon', 'Apple', 'Meta', 'Netflix', 'Tesla', 'Oracle'],
  end_client: ['TechCorp', 'DataSystems', 'CloudWorks', 'InnovateLabs', 'DigitalSolutions'],
  customer_poc: ['John Manager', 'Sarah Director', 'Mike VP', 'Lisa CTO', 'David Lead'],
  customer_poc_location: ['New York', 'San Francisco', 'Austin', 'Chicago', 'Seattle', 'Remote'],
  consultant_role: ['Software Engineer', 'Senior Developer', 'Tech Lead', 'Architect', 'Consultant'],
  
  employment_type: ['W2', 'C2C', '1099', 'Full-time', 'Part-time', 'Contract'],
  work_location: ['Remote', 'On-site', 'Hybrid', 'New York', 'San Francisco', 'Austin', 'Chicago', 'Seattle'],
  department: ['Engineering', 'Sales', 'Marketing', 'HR', 'Finance', 'Operations', 'IT', 'Legal'],
  position: ['Software Engineer', 'Senior Developer', 'Project Manager', 'Business Analyst', 'QA Engineer', 'DevOps Engineer', 'Data Scientist'],
  
  client_name: ['Microsoft', 'Google', 'Amazon', 'Apple', 'Meta', 'Netflix', 'Tesla', 'Oracle'],
  project_type: ['Development', 'Consulting', 'Support', 'Implementation', 'Migration', 'Testing'],
  
  contract_type: ['MSA', 'SOW', 'Direct', 'Subcontract', 'Prime'],
  payment_terms: ['Net 30', 'Net 45', 'Net 60', 'Bi-weekly', 'Monthly'],
  currency: ['USD', 'EUR', 'GBP', 'CAD', 'INR'],
  
  status: ['Draft', 'In Progress', 'Pending Approval', 'Approved', 'Rejected', 'Completed', 'On Hold'],
  priority: ['High', 'Medium', 'Low', 'Critical', 'Normal'],
  
  document_type: ['I-9', 'W-4', 'Passport', 'Visa', 'Driver License', 'SSN Card', 'Birth Certificate'],
  compliance_status: ['Compliant', 'Non-Compliant', 'Pending Review', 'Expired', 'Needs Update'],
  
  timesheet_status: ['Draft', 'Submitted', 'Approved', 'Rejected', 'Pushback'],
  billing_type: ['Billable', 'Non-Billable', 'PTO', 'Holiday', 'Training'],
  
  spoc_role: ['Technical Lead', 'Project Manager', 'Account Manager', 'HR Lead', 'Compliance Officer'],
  task_status: ['Not Started', 'In Progress', 'Completed', 'Blocked', 'On Hold'],
  task_priority: ['High', 'Medium', 'Low', 'Critical'],
  
  approval_type: ['Contract', 'Timesheet', 'Expense', 'Salary Change', 'Promotion'],
  approval_status: ['Pending', 'Approved', 'Rejected', 'Under Review']
};

class DropdownConfigService {
  private static instance: DropdownConfigService;
  
  public static getInstance(): DropdownConfigService {
    if (!DropdownConfigService.instance) {
      DropdownConfigService.instance = new DropdownConfigService();
    }
    return DropdownConfigService.instance;
  }

  /**
   * Get standardized options for a specific field
   */
  getOptions(fieldName: string): string[] {
    const options = STANDARDIZED_DROPDOWN_OPTIONS[fieldName];
    if (!options) {
      console.warn(`No standardized options found for field: ${fieldName}`);
      return [];
    }
    return [...options]; // Return a copy to prevent mutations
  }

  /**
   * Get filtered options based on a search query
   */
  getFilteredOptions(fieldName: string, query: string): string[] {
    const options = this.getOptions(fieldName);
    if (!query) return options;
    
    const lowerQuery = query.toLowerCase();
    return options.filter(option => 
      option.toLowerCase().includes(lowerQuery)
    );
  }

  /**
   * Validate if a value is in the standardized list
   */
  isValidOption(fieldName: string, value: string): boolean {
    const options = this.getOptions(fieldName);
    return options.includes(value);
  }

  /**
   * Clean and standardize a value (find closest match)
   */
  standardizeValue(fieldName: string, value: string | any): string {
    if (!value) return '';
    
    const stringValue = typeof value === 'string' ? value : String(value);
    if (!stringValue || stringValue.trim() === '') return '';
    
    const options = this.getOptions(fieldName);
    
    const exactMatch = options.find(option => 
      option.toLowerCase() === stringValue.toLowerCase()
    );
    if (exactMatch) return exactMatch;
    
    const partialMatch = options.find(option => 
      option.toLowerCase().includes(stringValue.toLowerCase()) ||
      stringValue.toLowerCase().includes(option.toLowerCase())
    );
    if (partialMatch) return partialMatch;
    
    console.warn(`No standardized match found for ${fieldName}: ${stringValue}`);
    return stringValue;
  }

  /**
   * Add a new option to a field (for dynamic additions)
   */
  addOption(fieldName: string, newValue: string): void {
    if (!STANDARDIZED_DROPDOWN_OPTIONS[fieldName]) {
      STANDARDIZED_DROPDOWN_OPTIONS[fieldName] = [];
    }
    
    if (!STANDARDIZED_DROPDOWN_OPTIONS[fieldName].includes(newValue)) {
      STANDARDIZED_DROPDOWN_OPTIONS[fieldName].push(newValue);
      console.log(`Added new option to ${fieldName}: ${newValue}`);
    }
  }

  /**
   * Get all available field names
   */
  getAvailableFields(): string[] {
    return Object.keys(STANDARDIZED_DROPDOWN_OPTIONS);
  }

  /**
   * Enhanced API fallback - use standardized options when API fails
   */
  async getOptionsWithFallback(fieldName: string): Promise<string[]> {
    try {
      const { dropdownApi } = await import('./api');
      const apiOptions = await dropdownApi.getOptions(fieldName);
      
      if (apiOptions && Array.isArray(apiOptions) && apiOptions.length > 0) {
        const cleanedOptions = apiOptions
          .map(option => {
            if (typeof option === 'string') {
              return this.standardizeValue(fieldName, option);
            } else if (typeof option === 'object' && option !== null) {
              const stringValue = option.value || option.label || option.name || option.text || String(option);
              return this.standardizeValue(fieldName, stringValue);
            }
            return String(option);
          })
          .filter(option => option && option.trim() !== '');
        
        const standardOptions = this.getOptions(fieldName);
        const mergedOptions = [...new Set([...standardOptions, ...cleanedOptions])];
        
        return mergedOptions;
      }
    } catch (error) {
      console.warn(`API failed for ${fieldName}, using standardized fallback:`, error);
    }
    
    return this.getOptions(fieldName);
  }
}

export const dropdownConfigService = DropdownConfigService.getInstance();
export default dropdownConfigService;
