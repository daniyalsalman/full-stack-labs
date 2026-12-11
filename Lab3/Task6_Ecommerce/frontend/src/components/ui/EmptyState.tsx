import type { ReactNode } from 'react';

interface EmptyStateProps {
  icon?: ReactNode;
  title: string;
  description: string;
  children?: ReactNode;
  compact?: boolean;
}

export function EmptyState({
  icon,
  title,
  description,
  children,
  compact = false,
}: EmptyStateProps) {
  return (
    <div
      className={`state-panel state-panel--empty text-center${compact ? ' state-panel--compact' : ''}`}
    >
      {icon && (
        <span className="state-panel__icon" aria-hidden="true">
          {icon}
        </span>
      )}
      <h2 className="h4 mb-2">{title}</h2>
      <p className="text-muted mb-3">{description}</p>
      {children && <div className="d-flex flex-wrap justify-content-center gap-2">{children}</div>}
    </div>
  );
}
