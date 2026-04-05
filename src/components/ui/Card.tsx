import React from 'react';
import { cn } from '@/src/lib/utils';

interface CardProps extends React.ComponentPropsWithoutRef<'div'> {
  title?: string;
  description?: string;
  footer?: React.ReactNode;
  children?: React.ReactNode;
  className?: string;
  headerVariant?: 'default' | 'primary';
}

export const Card = React.forwardRef<HTMLDivElement, CardProps>(
  ({ className, title, description, footer, children, headerVariant = 'default', ...props }, ref) => {
    return (
      <div ref={ref} className={cn('card', className)} {...props}>
        {(title || description) && (
          <div className={cn(
            "px-6 py-4 border-b",
            headerVariant === 'primary' ? "bg-primary text-white border-primary" : "bg-white text-gray-900 border-gray-100"
          )}>
            {title && <h3 className={cn("text-lg font-bold", headerVariant === 'primary' ? "text-white" : "text-gray-900")}>{title}</h3>}
            {description && <p className={cn("text-sm mt-1", headerVariant === 'primary' ? "text-white/80" : "text-gray-500")}>{description}</p>}
          </div>
        )}
        <div className="px-6 py-4">{children}</div>
        {footer && <div className="px-6 py-4 bg-gray-50 border-t border-gray-100">{footer}</div>}
      </div>
    );
  }
);

Card.displayName = 'Card';
