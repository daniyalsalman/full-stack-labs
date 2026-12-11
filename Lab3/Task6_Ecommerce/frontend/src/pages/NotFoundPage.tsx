import { Link } from 'react-router-dom';
import { ArrowRightIcon, SearchIcon } from '../components/ui/Icons';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

export function NotFoundPage() {
  useDocumentTitle('Page not found');

  return (
    <div className="container page-section">
      <div className="error-page text-center">
        <span className="error-code" aria-hidden="true">
          404
        </span>
        <div className="state-panel state-panel--empty position-relative">
          <span className="state-panel__icon" aria-hidden="true">
            <SearchIcon />
          </span>
          <h1 className="h3 mb-2">That page slipped out of the bag</h1>
          <p className="text-muted mb-4">
            The link may be broken or the page may have moved. The shop, cart, and checkout
            are all still where you left them.
          </p>
          <div className="d-flex flex-wrap justify-content-center gap-2">
            <Link className="btn btn-ink" to="/">
              Back to the shop
              <ArrowRightIcon className="btn-icon btn-icon--after" />
            </Link>
            <Link className="btn btn-outline-ink" to="/cart">
              Go to cart
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
