import React from 'react';

interface TableFormProps {
  children: React.ReactNode;
  onSubmit?: (e: React.FormEvent) => void;
  className?: string;
}

const TableForm: React.FC<TableFormProps> = ({ 
  children, 
  onSubmit, 
  className = "" 
}) => {
  return (
    <div className="w-full">
      <form onSubmit={onSubmit} className="w-full">
        <div className="shadow-md rounded-xl border border-gray-200 sm:overflow-x-auto">
          <table className={`w-full border-collapse bg-white ${className}`}>
            <tbody className="divide-y divide-gray-200">
              {React.Children.map(children, (child, index) => {
                if (React.isValidElement(child)) {
                  return React.cloneElement(child as React.ReactElement<any>, {
                    key: index,
                    className: `${child.props.className || ''} hover:bg-gray-50 transition-colors`
                  });
                }
                return child;
              })}
            </tbody>
          </table>
        </div>
      </form>
    </div>
  );
};

export default TableForm;
