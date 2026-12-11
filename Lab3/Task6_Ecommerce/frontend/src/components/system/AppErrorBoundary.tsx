import { Component, type ErrorInfo, type ReactNode } from 'react';
import { AlertIcon } from '../ui/Icons';

interface AppErrorBoundaryProps {
  children: ReactNode;
}

interface AppErrorBoundaryState {
  hasError: boolean;
}

export class AppErrorBoundary extends Component<
  AppErrorBoundaryProps,
  AppErrorBoundaryState
> {
  state: AppErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): AppErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('Uncaught application error', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="container page-section">
          <div className="state-panel text-center" role="alert">
            <span className="state-panel__icon" aria-hidden="true">
              <AlertIcon />
            </span>
            <h1 className="h3 mb-2">The storefront hit an unexpected error</h1>
            <p className="text-muted mb-4">
              Reload the page to try again. Your cart is stored on the server, so it should
              still be there.
            </p>
            <div className="d-flex flex-wrap justify-content-center gap-2">
              <button
                type="button"
                className="btn btn-ink"
                onClick={() => window.location.reload()}
              >
                Reload the app
              </button>
              <a className="btn btn-outline-ink" href="/">
                Go to the shop
              </a>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
