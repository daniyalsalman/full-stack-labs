import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import { api } from '../api/client';
import { AuthAside } from '../components/auth/AuthAside';
import { FormField } from '../components/ui/FormField';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useForm } from '../hooks/useForm';
import { getErrorDetails, getErrorMessage } from '../lib/errors';
import { getRedirectTarget } from '../lib/navigation';
import { useAuth } from '../providers/AuthProvider';
import { useToast } from '../providers/ToastProvider';
import type { LoginResponse } from '../types/api';

type LoginValues = {
  email: string;
  password: string;
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validateLogin(values: LoginValues) {
  const errors: Partial<Record<keyof LoginValues, string>> = {};
  if (!values.email.trim()) {
    errors.email = 'Enter your email address.';
  } else if (!EMAIL_PATTERN.test(values.email.trim())) {
    errors.email = 'Enter a valid email address.';
  }
  if (!values.password) {
    errors.password = 'Enter your password.';
  }
  return errors;
}

export function LoginPage() {
  useDocumentTitle('Log in');
  const { session, signIn } = useAuth();
  const { pushToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = getRedirectTarget(location.state);

  const loginMutation = useMutation<LoginResponse, Error, LoginValues>({
    mutationFn: (values) =>
      api.login({ email: values.email.trim(), password: values.password }),
    onSuccess: (result, values) => {
      signIn({
        name: result.name,
        email: values.email.trim().toLowerCase(),
      });
      const firstName = result.name.split(' ')[0] || result.name;
      pushToast(`Welcome back, ${firstName}.`);
      navigate(redirectTo, { replace: true });
    },
  });

  const form = useForm<LoginValues>({
    initialValues: { email: '', password: '' },
    validate: validateLogin,
    onSubmit: (values) => loginMutation.mutate(values),
  });

  if (session) {
    return <Navigate to="/" replace />;
  }

  const details = getErrorDetails(loginMutation.error);

  return (
    <section className="auth-page container">
      <div className="auth-card row g-0">
        <div className="col-lg-5">
          <AuthAside />
        </div>
        <div className="col-lg-7">
          <div className="auth-form-wrap">
            <p className="eyebrow">Welcome back</p>
            <h1 className="auth-title">Log in</h1>
            <p className="auth-lead">
              New here?{' '}
              <Link to="/signup" state={{ from: redirectTo }}>
                Create an account
              </Link>
              .
            </p>

            {loginMutation.isError && (
              <div className="alert alert-danger" role="alert">
                <strong>We could not sign you in.</strong>
                <p className="mb-1 mt-1">{getErrorMessage(loginMutation.error)}</p>
                {details.length > 0 && (
                  <ul className="error-details mb-0">
                    {details.map((detail, index) => (
                      <li key={`${detail}-${index}`}>{detail}</li>
                    ))}
                  </ul>
                )}
              </div>
            )}

            <form ref={form.formRef} onSubmit={form.handleSubmit} noValidate>
              <FormField
                fieldId="login-email"
                label="Email address"
                name="email"
                type="email"
                autoComplete="email"
                placeholder="jane@example.com"
                value={form.values.email}
                onChange={(event) => form.setField('email', event.target.value)}
                error={form.errors.email}
                required
              />
              <FormField
                fieldId="login-password"
                label="Password"
                name="password"
                type="password"
                autoComplete="current-password"
                placeholder="Enter your password"
                value={form.values.password}
                onChange={(event) => form.setField('password', event.target.value)}
                error={form.errors.password}
                required
              />
              <button
                type="submit"
                className="btn btn-ink btn-lg w-100 mt-2"
                disabled={loginMutation.isPending}
              >
                {loginMutation.isPending ? (
                  <>
                    <span className="spinner-border spinner-border-sm me-2" aria-hidden="true" />
                    Signing in…
                  </>
                ) : (
                  'Log in'
                )}
              </button>
            </form>

            <p className="auth-note">
              Demo sessions are kept in this browser. The NestJS API verifies your password
              but does not issue an access token.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
