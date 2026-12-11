import { useEffect } from 'react';
import { Link, isRouteErrorResponse, useRouteError } from 'react-router-dom';
import { AlertIcon, RefreshIcon } from '../components/ui/Icons';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

export function RouteErrorPage() {
  useDocumentTitle('Something went wrong');
  const error = useRouteError();

  useEffect(() => {
    console.error('Route error', error);
  }, [error]);

  const isNotFound = isRouteErrorResponse(error) && error.status === 404;
  const statusText = isRouteErrorResponse(error)
    ? error.statusText || `Request failed with status ${error.status}`
    : null;

  return (
    <div className="container page-section">
      <div className="state-panel text-center" role="alert">
        <span className="state-panel__icon" aria-hidden="true">
          <AlertIcon />
        </span>
        <h1 className="h3 mb-2">
          {isNotFound ? 'That page could not be found' : 'This page hit an unexpected error'}
        </h1>
        <p className="text-muted mb-3">
          {isNotFound
            ? 'The address may be incorrect, or the page may have moved.'
            : 'Something interrupted the page before it finished loading. Reloading usually fixes it.'}
        </p>
        {statusText && <p className="route-error-status">Server says: {statusText}</p>}
        <div className="d-flex flex-wrap justify-content-center gap-2 mt-3">
          <button
            type="button"
            className="btn btn-ink"
            onClick={() => window.location.reload()}
          >
            <RefreshIcon className="btn-icon" />
            Try again
          </button>
          <Link className="btn btn-outline-ink" to="/">
            Back to the shop
          </Link>
        </div>
      </div>
    </div>
  );
}
