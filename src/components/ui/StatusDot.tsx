import React from 'react';
import { cn } from '@/src/lib/utils';

interface StatusDotProps {
  status: string;
  label: string;
  className?: string;
}

export const StatusDot: React.FC<StatusDotProps> = ({ status, label, className }) => {
  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'active':
      case 'approved':
      case 'complete':
      case 'operacional':
      case 'ativo':
      case 'conforme':
        return 'bg-emerald-500 shadow-emerald-500/50';
      case 'expired':
      case 'failed':
      case 'rejected':
      case 'vencido':
      case 'falha':
      case 'não conforme':
      case 'incompleto':
        return 'bg-red-500 shadow-red-500/50';
      case 'maintenance':
      case 'maintenance_required':
      case 'reposição':
      case 'manutenção':
        return 'bg-amber-500 shadow-amber-500/50';
      default:
        return 'bg-gray-300 shadow-gray-300/50';
    }
  };

  return (
    <div className={cn("flex items-center justify-center", className)}>
      <div 
        className={cn(
          "w-3 h-3 rounded-full shadow-[0_0_8px] cursor-help transition-transform hover:scale-125",
          getStatusColor(status)
        )} 
        title={label}
      />
    </div>
  );
};
