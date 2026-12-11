import { MinusIcon, PlusIcon } from '../ui/Icons';

interface QuantityStepperProps {
  value: number;
  onChange: (nextValue: number) => void;
  label: string;
  disabled?: boolean;
  max?: number;
}

export function QuantityStepper({
  value,
  onChange,
  label,
  disabled = false,
  max = 99,
}: QuantityStepperProps) {
  return (
    <div className="quantity-stepper" role="group" aria-label={label}>
      <button
        type="button"
        className="quantity-stepper__button"
        onClick={() => onChange(value - 1)}
        disabled={disabled || value <= 1}
        aria-label="Decrease quantity"
      >
        <MinusIcon />
      </button>
      <span className="quantity-stepper__value" aria-live="polite" aria-label={`Quantity: ${value}`}>
        {value}
      </span>
      <button
        type="button"
        className="quantity-stepper__button"
        onClick={() => onChange(value + 1)}
        disabled={disabled || value >= max}
        aria-label="Increase quantity"
      >
        <PlusIcon />
      </button>
    </div>
  );
}
