import { useState } from 'react';
import { Link, useNavigate, useLocation, Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import FormField from '../components/Checkout/FormField';
import { Icon } from '../components/common';
import { validateLogin, validateRegister, passwordStrength } from '../utils/validation';

/** Shared two-column layout for the login and register pages. */
function AuthLayout({ title, subtitle, children }) {
  return (
    <div className="auth">
      <div className="auth-art" aria-hidden="true">
        <div>
          <p className="auth-art-logo">Shop<span>Nest</span></p>
          <h2>Your favourite products, one click away.</h2>
          <ul>
            <li><Icon name="check" size={18} /> Save your cart across devices</li>
            <li><Icon name="check" size={18} /> Track every order in one place</li>
            <li><Icon name="check" size={18} /> Faster checkout next time</li>
          </ul>
        </div>
      </div>
      <div className="auth-form-wrap">
        <div className="auth-card">
          <h1>{title}</h1>
          <p className="auth-sub">{subtitle}</p>
          {children}
        </div>
      </div>
    </div>
  );
}

function PasswordInput({ id, value, onChange, onBlur, error, autoComplete }) {
  const [visible, setVisible] = useState(false);
  return (
    <div className="pw-input">
      <input id={id} type={visible ? 'text' : 'password'} value={value} onChange={onChange} onBlur={onBlur} autoComplete={autoComplete}
        aria-invalid={Boolean(error)} aria-describedby={error ? `${id}-error` : undefined} />
      <button type="button" onClick={() => setVisible((v) => !v)} aria-label={visible ? 'Hide password' : 'Show password'}>
        <Icon name={visible ? 'eyeOff' : 'eye'} size={18} />
      </button>
    </div>
  );
}

/* ================= LOGIN ================= */
export function LoginPage() {
  const { login, isAuthenticated } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from && location.state.from !== '/login' ? location.state.from : '/';

  const [values, setValues] = useState({ email: '', password: '' });
  const [submitted, setSubmitted] = useState(false);
  const [serverError, setServerError] = useState('');
  const [loading, setLoading] = useState(false);

  if (isAuthenticated && !loading) return <Navigate to={redirectTo} replace />;

  const errors = submitted ? validateLogin(values) : {};
  const set = (k) => (e) => { setValues((v) => ({ ...v, [k]: e.target.value })); setServerError(''); };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitted(true);
    if (Object.keys(validateLogin(values)).length) return;
    setLoading(true);
    try {
      const user = await login(values);
      showToast(`Welcome back, ${user.name.split(' ')[0]}!`);
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setServerError(err.message);
      setLoading(false);
    }
  };

  return (
    <AuthLayout title="Welcome back" subtitle="Sign in to continue to checkout and see your orders.">
      {location.state?.from === '/checkout' && (
        <p className="auth-notice"><Icon name="lock" size={16} /> Please sign in to complete your purchase.</p>
      )}
      <form onSubmit={handleSubmit} noValidate className="auth-form">
        {serverError && <p className="form-alert" role="alert">{serverError}</p>}
        <FormField id="email" label="Email" type="email" autoComplete="email" value={values.email} onChange={set('email')} error={errors.email} />
        <FormField id="password" label="Password" error={errors.password}>
          <PasswordInput id="password" value={values.password} onChange={set('password')} error={errors.password} autoComplete="current-password" />
        </FormField>
        <button type="submit" className="btn btn-primary btn-lg btn-block" disabled={loading}>
          {loading ? <><span className="spinner spinner-sm" aria-hidden="true" /> Signing in…</> : 'Sign in'}
        </button>
      </form>
      <p className="auth-switch">
        New to ShopNest? <Link to="/register" state={location.state}>Create an account</Link>
      </p>
      <p className="auth-demo">Demo: accounts are stored only in this browser (simulated authentication).</p>
    </AuthLayout>
  );
}

/* ================= REGISTER ================= */
export function RegisterPage() {
  const { register, isAuthenticated } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from && !['/login', '/register'].includes(location.state.from) ? location.state.from : '/';

  const [values, setValues] = useState({ name: '', email: '', password: '', confirm: '', terms: false });
  const [touched, setTouched] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [serverError, setServerError] = useState('');
  const [loading, setLoading] = useState(false);

  if (isAuthenticated && !loading) return <Navigate to={redirectTo} replace />;

  const allErrors = validateRegister(values);
  const err = (k) => (touched[k] || submitted ? allErrors[k] : undefined);
  const set = (k) => (e) => {
    const v = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setValues((s) => ({ ...s, [k]: v }));
    setServerError('');
  };
  const blur = (k) => () => setTouched((t) => ({ ...t, [k]: true }));
  const strength = passwordStrength(values.password);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitted(true);
    if (Object.keys(allErrors).length) return;
    setLoading(true);
    try {
      await register(values);
      showToast('Account created – welcome to ShopNest!');
      navigate(redirectTo, { replace: true });
    } catch (error) {
      setServerError(error.message);
      setLoading(false);
    }
  };

  return (
    <AuthLayout title="Create your account" subtitle="It takes less than a minute.">
      <form onSubmit={handleSubmit} noValidate className="auth-form">
        {serverError && <p className="form-alert" role="alert">{serverError}</p>}
        <FormField id="name" label="Full name" autoComplete="name" value={values.name} onChange={set('name')} onBlur={blur('name')} error={err('name')} />
        <FormField id="email" label="Email" type="email" autoComplete="email" value={values.email} onChange={set('email')} onBlur={blur('email')} error={err('email')} />
        <FormField id="password" label="Password" error={err('password')}>
          <PasswordInput id="password" value={values.password} onChange={set('password')} onBlur={blur('password')} error={err('password')} autoComplete="new-password" />
          {values.password && (
            <div className={`pw-meter pw-${strength.score}`} aria-live="polite">
              <span><i /><i /><i /><i /></span>
              <small>{strength.label}</small>
            </div>
          )}
        </FormField>
        <FormField id="confirm" label="Confirm password" error={err('confirm')}>
          <PasswordInput id="confirm" value={values.confirm} onChange={set('confirm')} onBlur={blur('confirm')} error={err('confirm')} autoComplete="new-password" />
        </FormField>
        <label className={`check-row ${err('terms') ? 'has-error' : ''}`}>
          <input type="checkbox" checked={values.terms} onChange={set('terms')} aria-invalid={Boolean(err('terms'))} />
          <span>I agree to the Terms of Service and Privacy Policy</span>
        </label>
        {err('terms') && <p className="field-error" role="alert">{err('terms')}</p>}
        <button type="submit" className="btn btn-primary btn-lg btn-block" disabled={loading}>
          {loading ? <><span className="spinner spinner-sm" aria-hidden="true" /> Creating account…</> : 'Create account'}
        </button>
      </form>
      <p className="auth-switch">
        Already have an account? <Link to="/login" state={location.state}>Sign in</Link>
      </p>
    </AuthLayout>
  );
}
