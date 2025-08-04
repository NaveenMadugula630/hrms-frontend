import React from 'react';

export interface FormFieldProps {
  label: string;
  name: string;
  type?: 'text' | 'email' | 'password' | 'number' | 'date' | 'datetime-local' | 'file' | 'textarea' | 'select' | 'smart-select';
  value?: string | number;
  options?: { value: string; label: string }[];
  placeholder?: string;
  required?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  onChange?: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => void;
  onFileChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
  error?: string;
  className?: string;
  rows?: number;
  accept?: string;
  multiple?: boolean;
  tableMode?: boolean;
}

const FormField: React.FC<FormFieldProps> = ({
  label,
  name,
  type = 'text',
  value,
  options = [],
  placeholder,
  required = false,
  disabled = false,
  readOnly = false,
  onChange,
  onFileChange,
  error,
  className = '',
  rows = 3,
  accept,
  multiple = false,
  tableMode = false,
}) => {
  const baseInputClasses = `
    w-full px-3 py-2 sm:px-4 sm:py-3 border border-gray-300 rounded-xl shadow-md 
    focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500
    disabled:bg-gray-100 disabled:cursor-not-allowed disabled:text-gray-500
    text-sm sm:text-base transition-colors duration-200
    ${error ? 'border-red-500 focus:ring-red-500 focus:border-red-500' : ''}
    ${className}
  `.trim();

  const renderInput = () => {
    const inputProps = {
      id: name,
      name,
      required,
      disabled,
      readOnly,
      placeholder,
    };

    switch (type) {
      case 'textarea':
        return (
          <textarea
            {...inputProps}
            value={value || ''}
            onChange={onChange}
            rows={rows}
            className={`${baseInputClasses} min-h-[80px] resize-y`}
          />
        );

      case 'select':
        return (
          <select
            {...inputProps}
            value={value || ''}
            onChange={onChange}
            className={baseInputClasses}
          >
            <option value="">Select {label}</option>
            {options.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        );

      case 'smart-select':
        return (
          <div className="relative">
            <input
              {...inputProps}
              type="text"
              value={value || ''}
              onChange={onChange}
              list={`${name}-datalist`}
              placeholder={placeholder || `Enter or select ${label.toLowerCase()}`}
              className={baseInputClasses}
            />
            <datalist id={`${name}-datalist`}>
              {options.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </datalist>
          </div>
        );

      case 'file':
        return (
          <input
            {...inputProps}
            type="file"
            onChange={onFileChange || onChange}
            accept={accept}
            multiple={multiple}
            className={`${baseInputClasses} file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-sm file:font-medium file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100`}
          />
        );

      default:
        return (
          <input
            {...inputProps}
            type={type}
            value={value || ''}
            onChange={onChange}
            className={baseInputClasses}
          />
        );
    }
  };

  if (tableMode) {
    return (
      <div className="w-full">
        {renderInput()}
        {error && (
          <div className="text-red-600 text-xs sm:text-sm mt-1 px-1">{error}</div>
        )}
      </div>
    );
  }

  if (label === '') {
    return (
      <tr className="table-form">
        <td></td>
        <td>
          {renderInput()}
          {error && (
            <div className="text-red-600 text-xs sm:text-sm mt-1 px-1">{error}</div>
          )}
        </td>
      </tr>
    );
  }

  return (
    <tr className="table-form">
      <td>
        <label htmlFor={name} className="block text-sm sm:text-base font-medium text-gray-700">
          {label}
          {required && <span className="text-red-500 ml-1">*</span>}
        </label>
      </td>
      <td>
        {renderInput()}
        {error && (
          <div className="text-red-600 text-xs sm:text-sm mt-1 px-1">{error}</div>
        )}
      </td>
    </tr>
  );
};

export default FormField;
