import React from 'react';
import SmartInput from './SmartInput';
import FormField from './FormField';

interface SmartFormFieldProps {
  label: string;
  name: string;
  type?: 'text' | 'email' | 'password' | 'number' | 'date' | 'select' | 'textarea' | 'file' | 'checkbox' | 'smart';
  value: any;
  onChange: (value: any) => void;
  options?: { value: string; label: string }[];
  placeholder?: string;
  required?: boolean;
  disabled?: boolean;
  error?: string;
  className?: string;
  module?: string;
  context?: Record<string, any>;
  enableEmployeeMatching?: boolean;
  enableSmartSuggestions?: boolean;
}

const SmartFormField: React.FC<SmartFormFieldProps> = ({
  type = 'text',
  module,
  context,
  enableEmployeeMatching = false,
  enableSmartSuggestions = true,
  ...props
}) => {
  if (type === 'smart') {
    return (
      <tr>
        <td className="form-label">
        </td>
        <td className="form-input-cell">
          <SmartInput
            label={props.label}
            name={props.name}
            type="text"
            value={props.value}
            onChange={props.onChange}
            placeholder={props.placeholder}
            required={props.required}
            disabled={props.disabled}
            module={module}
            context={context}
            enableEmployeeMatching={enableEmployeeMatching}
            enableSmartSuggestions={enableSmartSuggestions}
            className={props.className}
          />
          {props.error && (
            <div className="mt-1 text-sm text-red-600">{props.error}</div>
          )}
        </td>
      </tr>
    );
  }

  return <FormField {...props} type={type as any} />;
};

export default SmartFormField;
