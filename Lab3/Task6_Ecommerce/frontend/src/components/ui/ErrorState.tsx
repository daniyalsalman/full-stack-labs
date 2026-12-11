import { getErrorDetails, getErrorMessage } from '../../lib/errors';
import { AlertIcon, RefreshIcon } from './Icons';

interface ErrorStateProps {
  title?: string;
  error: unknown;
  onRetry?: () => void;
  isRetrying?: boolean;
  compact?: boolean;
}

export function ErrorState({
  title = 'We could not load this page',
  error,
  onRetry,
  isRetrying = false,
  compact = false,
}: ErrorStateProps) {
  const details = getErrorDetails(error);

  return (
    <div className={`state-panel${compact ? ' state-panel--compact' : ''}`} role="alert">
      <span className="state-panel__icon" aria-hidden="true">
        <AlertIcon />
      </span>
      <h2 className="h4 mb-2">{title}</h2>
      <p className="text-muted mb-3">{getErrorMessage(error)}</p>
      {details.length > 0 && (
        <ul className="error-details">
          {details.map((detail, index) => (
            <li key={`${detail}-${index}`}>{detail}</li>
          ))}
        </ul>
      )}
      {onRetry && (
        <button
          type="button"
          className="btn btn-ink"
          onClick={onRetry}
          disabled={isRetrying}
        >
          {isRetrying ? (
            <>
              <span className="spinner-border spinner-border-sm me-2" aria-hidden="true" />
              Retrying…
            </>
          ) : (
            <>
              <RefreshIcon className="btn-icon" />
              Try again
            </>
          )}
        </button>
      )}
      <p className="state-panel__hint">
        If this keeps happening, check that the ShopEase API is running and reachable from
        this browser.
      </p>
    </div>
  );
}
