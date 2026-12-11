import type { InputHTMLAttributes } from 'react';

interface FormFieldProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, 'id' | 'className'> {
  fieldId: string;
  label: string;
  error?: string;
  hint?: string;
  className?: string;
}

export function FormField({
  fieldId,
  label,
  error,
  hint,
  className,
  ...inputProps
}: FormFieldProps) {
  const describedBy =
    [error ? `${fieldId}-error` : null, hint ? `${fieldId}-hint` : null]
      .filter(Boolean)
      .join(' ') || undefined;

  return (
    <div className={className ?? 'mb-3'}>
      <label className="form-label" htmlFor={fieldId}>
        {label}
      </label>
      <input
        {...inputProps}
        id={fieldId}
        className={`form-control${error ? ' is-invalid' : ''}`}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
      />
      {hint && (
        <div className="form-text" id={`${fieldId}-hint`}>
          {hint}
        </div>
      )}
      {error && (
        <div className="invalid-feedback" id={`${fieldId}-error`}>
          {error}
        </div>
      )}
    </div>
  );
}
