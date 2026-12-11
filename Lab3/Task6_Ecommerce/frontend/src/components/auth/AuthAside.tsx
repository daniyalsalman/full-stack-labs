import { Link } from 'react-router-dom';
import { CheckIcon } from '../ui/Icons';

const POINTS = [
  'A short collection instead of endless pages',
  'Flat $5 shipping and clear totals',
  'Guest checkout, or sign in for a personal touch',
];

export function AuthAside() {
  return (
    <div className="auth-aside h-100">
      <Link className="auth-brand" to="/">
        ShopEase
      </Link>
      <p className="eyebrow eyebrow--light mt-4">Shop without the noise</p>
      <h2 className="auth-aside__title">A simpler way to shop.</h2>
      <p className="auth-aside__lead">
        Six useful things, fair prices, and a checkout that gets out of the way.
      </p>
      <ul className="check-list check-list--light">
        {POINTS.map((point) => (
          <li key={point}>
            <CheckIcon className="icon-sm" />
            {point}
          </li>
        ))}
      </ul>
      <p className="auth-aside__note mb-0">
        This is a classroom demo. Accounts and sessions live in the local browser and the
        NestJS store.
      </p>
    </div>
  );
}
