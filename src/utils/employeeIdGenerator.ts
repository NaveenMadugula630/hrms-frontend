const EMPLOYEE_ID_COUNTER_KEY = 'hrms_employee_id_counters';

interface ClientCounter {
  [clientPrefix: string]: number;
}

export const generateEmployeeId = (clientName: string): string => {
  if (!clientName || clientName.length < 2) {
    throw new Error('Client name must be at least 2 characters long');
  }

  const clientPrefix = clientName.substring(0, 2).toUpperCase();
  
  const stored = localStorage.getItem(EMPLOYEE_ID_COUNTER_KEY);
  const counters: ClientCounter = stored ? JSON.parse(stored) : {};
  
  const nextSequence = (counters[clientPrefix] || 0) + 1;
  
  counters[clientPrefix] = nextSequence;
  localStorage.setItem(EMPLOYEE_ID_COUNTER_KEY, JSON.stringify(counters));
  
  const sequenceStr = nextSequence.toString().padStart(4, '0');
  
  return `${clientPrefix}${sequenceStr}`;
};

export const getNextEmployeeId = (clientName: string): string => {
  return generateEmployeeId(clientName);
};

export const resetEmployeeIdCounter = (clientName: string): void => {
  const clientPrefix = clientName.substring(0, 2).toUpperCase();
  const stored = localStorage.getItem(EMPLOYEE_ID_COUNTER_KEY);
  const counters: ClientCounter = stored ? JSON.parse(stored) : {};
  
  delete counters[clientPrefix];
  localStorage.setItem(EMPLOYEE_ID_COUNTER_KEY, JSON.stringify(counters));
};
