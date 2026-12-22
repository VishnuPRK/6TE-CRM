import { useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { Button, Field, Input, useToast } from '@/components/ui';
import { LogoMark } from '@/components/layout/Logo';
import { useAuth } from './AuthContext';
import { CraneIllustration } from './CraneIllustration';
import './login.css';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function LoginPage() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const toast = useToast();
  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});

  if (user) return <Navigate to="/" replace />;

  const submit = (e) => {
    e.preventDefault();
    const next = {};
    if (!EMAIL_PATTERN.test(form.email.trim())) next.email = 'Enter a valid email address.';
    if (form.password.length < 4) next.password = 'Password must be at least 4 characters.';
    setErrors(next);
    if (Object.keys(next).length) return;

    login(form.email.trim());
    navigate(location.state?.from?.pathname ?? '/', { replace: true });
  };

  return (
    <div className="login">
      <section className="login__panel">
        <form className="login__form" onSubmit={submit} noValidate>
          <LogoMark size={42} />
          <h1 className="login__title">Log in to Site CRM</h1>
          <p className="login__lead">Projects, workers, materials and spends in one place.</p>

          <Field label="Email" error={errors.email}>
            <Input
              type="email"
              placeholder="you@company.com"
              autoComplete="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
          </Field>
          <Field label="Password" error={errors.password}>
            <Input
              type="password"
              autoComplete="current-password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
            />
          </Field>

          <Button type="submit" variant="primary" size="lg" block>
            Log in
          </Button>
          <button type="button" className="link login__forgot" onClick={() => toast('Ask the site owner to reset your password.')}>
            Forgot password?
          </button>
          <p className="login__demo">Demo: any email and a password of 4+ characters.</p>
        </form>
      </section>
      <section className="login__art" aria-hidden>
        <CraneIllustration />
      </section>
    </div>
  );
}
