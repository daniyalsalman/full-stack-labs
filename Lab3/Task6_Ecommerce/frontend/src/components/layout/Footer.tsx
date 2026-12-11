import { Link } from 'react-router-dom';

export function Footer() {
  return (
    <footer className="site-footer mt-auto">
      <div className="container py-4">
        <div className="d-flex flex-column flex-md-row justify-content-between gap-3 align-items-md-center">
          <div>
            <Link className="footer-brand" to="/">
              ShopEase
            </Link>
            <p className="footer-tagline mb-0">Everyday essentials, one cart away.</p>
          </div>
          <nav className="footer-links" aria-label="Footer navigation">
            <Link to="/">Shop</Link>
            <Link to="/cart">Cart</Link>
            <Link to="/login">Log in</Link>
            <Link to="/signup">Create account</Link>
          </nav>
          <p className="footer-meta mb-0">
            © {new Date().getFullYear()} ShopEase · Demo storefront
          </p>
        </div>
      </div>
    </footer>
  );
}
