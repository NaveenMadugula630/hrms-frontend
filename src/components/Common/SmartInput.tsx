import React, { useState, useEffect, useRef } from 'react';
import { Search, Lightbulb, User, CheckCircle } from 'lucide-react';
import { aiService, SmartSuggestion, EmployeeMatch } from '../../services/aiService';

interface SmartInputProps {
  label: string;
  name: string;
  type?: 'text' | 'email' | 'select';
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  required?: boolean;
  disabled?: boolean;
  module?: string;
  context?: Record<string, any>;
  enableEmployeeMatching?: boolean;
  enableSmartSuggestions?: boolean;
  className?: string;
}

const SmartInput: React.FC<SmartInputProps> = ({
  label,
  name,
  type = 'text',
  value,
  onChange,
  placeholder,
  required = false,
  disabled = false,
  module = '',
  context = {},
  enableEmployeeMatching = false,
  enableSmartSuggestions = true,
  className = ''
}) => {
  const [suggestions, setSuggestions] = useState<SmartSuggestion[]>([]);
  const [employeeMatches, setEmployeeMatches] = useState<EmployeeMatch[]>([]);
  const [autoCompleteOptions, setAutoCompleteOptions] = useState<string[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const suggestionsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (enableSmartSuggestions && showSuggestions && !value) {
      loadSmartSuggestions();
    }
  }, [showSuggestions, enableSmartSuggestions, name, module]);

  useEffect(() => {
    if (enableEmployeeMatching && value.length > 2) {
      loadEmployeeMatches();
    } else {
      setEmployeeMatches([]);
    }
  }, [value, enableEmployeeMatching]);

  useEffect(() => {
    if (value.length > 1) {
      loadAutoCompleteOptions();
    } else {
      setAutoCompleteOptions([]);
    }
  }, [value, name]);

  const loadSmartSuggestions = async () => {
    try {
      setLoading(true);
      const smartSuggestions = await aiService.getFieldSuggestions(module, name, context);
      setSuggestions(smartSuggestions);
    } catch (error) {
      console.error('Failed to load smart suggestions:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadEmployeeMatches = async () => {
    try {
      const matches = await aiService.findEmployeeMatches({
        name: name.includes('name') ? value : undefined,
        email: name.includes('email') ? value : undefined,
        employeeId: name.includes('employee_id') ? value : undefined
      });
      setEmployeeMatches(matches);
    } catch (error) {
      console.error('Failed to load employee matches:', error);
    }
  };

  const loadAutoCompleteOptions = async () => {
    try {
      const options = await aiService.getAutoCompleteOptions(name, value, context);
      setAutoCompleteOptions(options);
    } catch (error) {
      console.error('Failed to load auto-complete options:', error);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value;
    onChange(newValue);
  };

  const handleSuggestionClick = (suggestion: SmartSuggestion) => {
    onChange(suggestion.value);
    setShowSuggestions(false);
    setAutoCompleteOptions([]);
  };

  const handleEmployeeMatchClick = (match: EmployeeMatch) => {
    if (name.includes('name')) {
      onChange(`${match.employee.first_name} ${match.employee.last_name}`);
    } else if (name.includes('email')) {
      onChange(match.employee.email);
    } else if (name.includes('employee_id')) {
      onChange(match.employee.username);
    }
    setEmployeeMatches([]);
    setShowSuggestions(false);
  };

  const handleAutoCompleteClick = (option: string) => {
    onChange(option);
    setAutoCompleteOptions([]);
    setShowSuggestions(false);
  };

  const handleFocus = () => {
    setShowSuggestions(true);
  };

  const handleBlur = (e: React.FocusEvent) => {
    setTimeout(() => {
      if (!suggestionsRef.current?.contains(e.relatedTarget as Node)) {
        setShowSuggestions(false);
        setAutoCompleteOptions([]);
      }
    }, 150);
  };

  const hasAnySuggestions = suggestions.length > 0 || employeeMatches.length > 0 || autoCompleteOptions.length > 0;

  return (
    <div className="relative">
      <label className="block text-sm font-medium text-gray-700 mb-1">
        {label}
        {required && <span className="text-red-500 ml-1">*</span>}
      </label>
      
      <div className="relative">
        <input
          ref={inputRef}
          type={type}
          name={name}
          value={value}
          onChange={handleInputChange}
          onFocus={handleFocus}
          onBlur={handleBlur}
          placeholder={placeholder}
          disabled={disabled}
          required={required}
          className={`form-input w-full pr-10 ${className} ${
            hasAnySuggestions && showSuggestions ? 'border-blue-300 ring-1 ring-blue-200' : ''
          }`}
        />
        
        {/* Smart indicator icons */}
        <div className="absolute inset-y-0 right-0 flex items-center pr-3 space-x-1">
          {enableSmartSuggestions && suggestions.length > 0 && (
            <div title="Smart suggestions available">
              <Lightbulb className="w-4 h-4 text-yellow-500" />
            </div>
          )}
          {enableEmployeeMatching && employeeMatches.length > 0 && (
            <div title="Employee matches found">
              <User className="w-4 h-4 text-blue-500" />
            </div>
          )}
          {autoCompleteOptions.length > 0 && (
            <div title="Auto-complete available">
              <Search className="w-4 h-4 text-gray-400" />
            </div>
          )}
          {loading && (
            <div className="w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
          )}
        </div>
      </div>

      {/* Suggestions dropdown */}
      {showSuggestions && hasAnySuggestions && (
        <div
          ref={suggestionsRef}
          className="absolute z-50 w-full mt-1 bg-white border border-gray-200 rounded-xl shadow-lg max-h-64 overflow-y-auto"
        >
          {/* Smart suggestions */}
          {suggestions.length > 0 && (
            <div className="p-2">
              <div className="flex items-center text-xs font-medium text-gray-500 mb-2">
                <Lightbulb className="w-3 h-3 mr-1" />
                Smart Suggestions
              </div>
              {suggestions.map((suggestion, index) => (
                <button
                  key={index}
                  onClick={() => handleSuggestionClick(suggestion)}
                  className="w-full text-left px-3 py-2 hover:bg-blue-50 rounded-lg transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-900">{suggestion.value}</span>
                    <div className="flex items-center space-x-1">
                      <span className="text-xs text-gray-500">
                        {Math.round(suggestion.confidence * 100)}%
                      </span>
                      <CheckCircle className="w-3 h-3 text-green-500" />
                    </div>
                  </div>
                  <div className="text-xs text-gray-500 mt-1">{suggestion.reason}</div>
                </button>
              ))}
            </div>
          )}

          {/* Employee matches */}
          {employeeMatches.length > 0 && (
            <div className="p-2 border-t border-gray-100">
              <div className="flex items-center text-xs font-medium text-gray-500 mb-2">
                <User className="w-3 h-3 mr-1" />
                Employee Matches
              </div>
              {employeeMatches.map((match, index) => (
                <button
                  key={index}
                  onClick={() => handleEmployeeMatchClick(match)}
                  className="w-full text-left px-3 py-2 hover:bg-blue-50 rounded-lg transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-sm text-gray-900">
                        {match.employee.first_name} {match.employee.last_name}
                      </div>
                      <div className="text-xs text-gray-500">{match.employee.email}</div>
                    </div>
                    <div className="text-xs text-gray-500">
                      {Math.round(match.confidence * 100)}% match
                    </div>
                  </div>
                  <div className="text-xs text-gray-500 mt-1">{match.matchReason}</div>
                </button>
              ))}
            </div>
          )}

          {/* Auto-complete options */}
          {autoCompleteOptions.length > 0 && (
            <div className="p-2 border-t border-gray-100">
              <div className="flex items-center text-xs font-medium text-gray-500 mb-2">
                <Search className="w-3 h-3 mr-1" />
                Suggestions
              </div>
              {autoCompleteOptions.map((option, index) => (
                <button
                  key={index}
                  onClick={() => handleAutoCompleteClick(option)}
                  className="w-full text-left px-3 py-2 hover:bg-gray-50 rounded-lg transition-colors text-sm text-gray-900"
                >
                  {option}
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default SmartInput;
