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

type SignupValues = {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validateSignup(values: SignupValues) {
  const errors: Partial<Record<keyof SignupValues, string>> = {};
  if (!values.name.trim()) {
    errors.name = 'Enter your full name.';
  }
  if (!values.email.trim()) {
    errors.email = 'Enter your email address.';
  } else if (!EMAIL_PATTERN.test(values.email.trim())) {
    errors.email = 'Enter a valid email address.';
  }
  if (values.password.length < 8) {
    errors.password = 'Use at least 8 characters.';
  }
  if (values.confirmPassword !== values.password) {
    errors.confirmPassword = 'The passwords do not match.';
  }
  return errors;
}

export function SignupPage() {
  useDocumentTitle('Create account');
  const { session, signIn } = useAuth();
  const { pushToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = getRedirectTarget(location.state);

  const signupMutation = useMutation<LoginResponse, Error, SignupValues>({
    mutationFn: async (values) => {
      const email = values.email.trim();
      await api.signup({
        name: values.name.trim(),
        email,
        password: values.password,
      });
      try {
        return await api.login({ email, password: values.password });
      } catch {
        throw new Error(
          'Your account was created, but automatic sign-in failed. Please log in with your new credentials.',
        );
      }
    },
    onSuccess: (result, values) => {
      signIn({
        name: result.name,
        email: values.email.trim().toLowerCase(),
      });
      const firstName = result.name.split(' ')[0] || result.name;
      pushToast(`Welcome to ShopEase, ${firstName}.`);
      navigate(redirectTo, { replace: true });
    },
  });

  const form = useForm<SignupValues>({
    initialValues: { name: '', email: '', password: '', confirmPassword: '' },
    validate: validateSignup,
    onSubmit: (values) => signupMutation.mutate(values),
  });

  if (session) {
    return <Navigate to="/" replace />;
  }

  const details = getErrorDetails(signupMutation.error);

  return (
    <section className="auth-page container">
      <div className="auth-card row g-0">
        <div className="col-lg-5">
          <AuthAside />
        </div>
        <div className="col-lg-7">
          <div className="auth-form-wrap">
            <p className="eyebrow">Join ShopEase</p>
            <h1 className="auth-title">Create your account</h1>
            <p className="auth-lead">
              Already have an account?{' '}
              <Link to="/login" state={{ from: redirectTo }}>
                Log in
              </Link>
              .
            </p>

            {signupMutation.isError && (
              <div className="alert alert-danger" role="alert">
                <strong>We could not complete sign-up.</strong>
                <p className="mb-1 mt-1">{getErrorMessage(signupMutation.error)}</p>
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
                fieldId="signup-name"
                label="Full name"
                name="name"
                autoComplete="name"
                placeholder="Jane Doe"
                value={form.values.name}
                onChange={(event) => form.setField('name', event.target.value)}
                error={form.errors.name}
                required
              />
              <FormField
                fieldId="signup-email"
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
                fieldId="signup-password"
                label="Password"
                name="password"
                type="password"
                autoComplete="new-password"
                placeholder="At least 8 characters"
                value={form.values.password}
                onChange={(event) => form.setField('password', event.target.value)}
                error={form.errors.password}
                hint="Use at least 8 characters."
                required
              />
              <FormField
                fieldId="signup-confirm"
                label="Confirm password"
                name="confirmPassword"
                type="password"
                autoComplete="new-password"
                placeholder="Repeat your password"
                value={form.values.confirmPassword}
                onChange={(event) => form.setField('confirmPassword', event.target.value)}
                error={form.errors.confirmPassword}
                required
              />
              <button
                type="submit"
                className="btn btn-ink btn-lg w-100 mt-2"
                disabled={signupMutation.isPending}
              >
                {signupMutation.isPending ? (
                  <>
                    <span className="spinner-border spinner-border-sm me-2" aria-hidden="true" />
                    Creating account…
                  </>
                ) : (
                  'Create account'
                )}
              </button>
            </form>

            <p className="auth-note">
              Demo accounts are stored by the local NestJS backend. No email verification is
              performed.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
