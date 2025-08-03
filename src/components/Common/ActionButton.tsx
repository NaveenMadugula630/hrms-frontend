import React from 'react';
import { Edit, Eye, Download, Plus, Trash, CheckCircle, XCircle, Clock } from 'lucide-react';
import Button from './Button';

type ActionType = 'edit' | 'view' | 'download' | 'add' | 'delete' | 'approve' | 'reject' | 'pending';

interface ActionButtonProps {
  action: ActionType;
  label?: string;
  onClick?: () => void;
  size?: 'sm' | 'md' | 'lg';
  fullWidth?: boolean;
  disabled?: boolean;
  className?: string;
}

const ActionButton: React.FC<ActionButtonProps> = ({
  action,
  label,
  onClick,
  size = 'sm',
  fullWidth = false,
  disabled = false,
  className = ''
}) => {
  const getActionConfig = () => {
    switch (action) {
      case 'edit':
        return {
          icon: Edit,
          defaultLabel: 'Edit',
          variant: 'secondary' as const
        };
      case 'view':
        return {
          icon: Eye,
          defaultLabel: 'View',
          variant: 'secondary' as const
        };
      case 'download':
        return {
          icon: Download,
          defaultLabel: 'Download',
          variant: 'secondary' as const
        };
      case 'add':
        return {
          icon: Plus,
          defaultLabel: 'Add',
          variant: 'primary' as const
        };
      case 'delete':
        return {
          icon: Trash,
          defaultLabel: 'Delete',
          variant: 'danger' as const
        };
      case 'approve':
        return {
          icon: CheckCircle,
          defaultLabel: 'Approve',
          variant: 'primary' as const
        };
      case 'reject':
        return {
          icon: XCircle,
          defaultLabel: 'Reject',
          variant: 'danger' as const
        };
      case 'pending':
        return {
          icon: Clock,
          defaultLabel: 'Pending',
          variant: 'outline' as const
        };
      default:
        return {
          icon: Eye,
          defaultLabel: 'View',
          variant: 'secondary' as const
        };
    }
  };

  const { icon, defaultLabel, variant } = getActionConfig();
  const buttonLabel = label || defaultLabel;

  return (
    <Button
      icon={icon}
      variant={variant}
      size={size}
      onClick={onClick}
      fullWidth={fullWidth}
      disabled={disabled}
      className={className}
    >
      {buttonLabel}
    </Button>
  );
};

export default ActionButton;
