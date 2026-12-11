import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useCartQuery } from '../../api/queries';
import { useAuth } from '../../providers/AuthProvider';
import { useToast } from '../../providers/ToastProvider';
import { CartIcon, UserIcon } from '../ui/Icons';

function navLinkClass({ isActive }: { isActive: boolean }): string {
  return `nav-link site-nav-link${isActive ? ' active' : ''}`;
}

export function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const cartQuery = useCartQuery();
  const { session, isAuthenticated, signOut } = useAuth();
  const { pushToast } = useToast();

  const itemCount =
    cartQuery.data?.reduce((total, item) => total + item.quantity, 0) ?? 0;
  const cartCountLabel = itemCount > 99 ? '99+' : String(itemCount);

  useEffect(() => {
    setIsMenuOpen(false);
  }, [location.pathname]);

  const handleSignOut = () => {
    signOut();
    pushToast('You have been signed out.', 'info');
    navigate('/');
  };

  return (
    <header className="site-header sticky-top">
      <nav className="navbar navbar-expand-lg container py-2" aria-label="Main navigation">
        <Link className="navbar-brand d-flex align-items-center gap-2" to="/">
          <span className="brand-mark" aria-hidden="true">
            <CartIcon />
          </span>
          <span>ShopEase</span>
        </Link>

        <button
          className="navbar-toggler"
          type="button"
          aria-controls="site-nav"
          aria-expanded={isMenuOpen}
          aria-label="Toggle navigation"
          onClick={() => setIsMenuOpen((current) => !current)}
        >
          <span className="navbar-toggler-icon" />
        </button>

        <div
          className={`collapse navbar-collapse${isMenuOpen ? ' show' : ''}`}
          id="site-nav"
        >
          <ul className="navbar-nav mx-auto mb-2 mb-lg-0 gap-lg-2">
            <li className="nav-item">
              <NavLink className={navLinkClass} to="/" end>
                Shop
              </NavLink>
            </li>
            <li className="nav-item">
              <NavLink className={navLinkClass} to="/cart">
                <span className="d-inline-flex align-items-center gap-2">
                  <CartIcon className="nav-icon" />
                  Cart
                  {itemCount > 0 && (
                    <span className="cart-count" aria-label={`${itemCount} items in cart`}>
                      {cartCountLabel}
                    </span>
                  )}
                </span>
              </NavLink>
            </li>
          </ul>

          <div className="d-flex flex-column flex-lg-row align-items-lg-center gap-2">
            {isAuthenticated && session ? (
              <>
                <span className="signed-in-text">
                  <UserIcon className="nav-icon" />
                  <span className="signed-in-text__name">{session.name}</span>
                </span>
                <button type="button" className="btn btn-outline-ink btn-sm" onClick={handleSignOut}>
                  Sign out
                </button>
              </>
            ) : (
              <>
                <Link className="btn btn-link-ink btn-sm" to="/login">
                  Log in
                </Link>
                <Link className="btn btn-ink btn-sm" to="/signup">
                  Create account
                </Link>
              </>
            )}
          </div>
        </div>
      </nav>
    </header>
  );
}
