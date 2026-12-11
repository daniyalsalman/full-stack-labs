import { useCallback, useRef, useState, type FormEvent, type RefObject } from 'react';

export type FormErrors<T extends string> = Partial<Record<T, string>>;
export type FormValidator<T extends Record<string, string>> = (
  values: T,
) => FormErrors<keyof T & string>;

interface UseFormOptions<T extends Record<string, string>> {
  initialValues: T;
  validate: FormValidator<T>;
  onSubmit: (values: T) => void | Promise<void>;
}

interface UseFormResult<T extends Record<string, string>> {
  values: T;
  errors: FormErrors<keyof T & string>;
  formRef: RefObject<HTMLFormElement | null>;
  setField: (field: keyof T & string, value: string) => void;
  handleSubmit: (event: FormEvent<HTMLFormElement>) => void;
}

export function useForm<T extends Record<string, string>>({
  initialValues,
  validate,
  onSubmit,
}: UseFormOptions<T>): UseFormResult<T> {
  const [values, setValues] = useState<T>(initialValues);
  const [errors, setErrors] = useState<FormErrors<keyof T & string>>({});
  const formRef = useRef<HTMLFormElement>(null);

  const setField = useCallback((field: keyof T & string, value: string) => {
    setValues((current) => ({ ...current, [field]: value }) as T);
    setErrors((current) => {
      if (!current[field]) {
        return current;
      }
      const next = { ...current };
      delete next[field];
      return next;
    });
  }, []);

  const handleSubmit = useCallback(
    (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      const nextErrors = validate(values);
      setErrors(nextErrors);

      if (Object.keys(nextErrors).length > 0) {
        requestAnimationFrame(() => {
          formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
        });
        return;
      }

      void onSubmit(values);
    },
    [onSubmit, validate, values],
  );

  return { values, errors, formRef, setField, handleSubmit };
}
