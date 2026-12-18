import { email } from 'zod';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { Brand } from '../components/Common';
import { useAuth } from '../context/AuthContext';
export default function Account({ register = false }) {
  const { authenticate } = useAuth();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  async function submit(event) {
    event.preventDefault();
    const values = Object.fromEntries(new FormData(event.currentTarget));
    if (register && !values.name.trim()) return setError('Enter your name.');
    if (!email().max(254).safeParse(values.email.trim().toLowerCase()).success)
      return setError('Enter a valid email address.');
    if (
      values.password.length < 8 ||
      new TextEncoder().encode(values.password).length > 72
    )
      return setError(
        'Password must be at least 8 characters and at most 72 bytes.',
      );
    setBusy(true);
    try {
      await authenticate(register ? 'register' : 'login', values);
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="account">
      <aside>
        <Brand />
        <div className="art" aria-hidden="true">
          <div className="card back"></div>
          <div className="card front">
            <Brand />
            <span>•••• •••• •••• 0248</span>
            <b>USD</b>
          </div>
        </div>
        <div>
          <div className="pitch">
            Know where your
            <br />
            money goes.
          </div>
          <p>Track daily expenses and see how they add up.</p>
        </div>
      </aside>
      <main>
        <form onSubmit={submit} noValidate>
          <h1>{register ? 'Create your account' : 'Welcome back'}</h1>
          <p>
            {register
              ? 'Start tracking your spending.'
              : 'Sign in to your SpendWise account.'}
          </p>
          {register && (
            <label>
              Name
              <input name="name" autoComplete="name" maxLength="80" required />
            </label>
          )}
          <label>
            Email
            <input
              type="email"
              name="email"
              maxLength="254"
              autoComplete="email"
              placeholder="you@example.com"
              required
            />
          </label>
          <label>
            Password
            <input
              type="password"
              name="password"
              placeholder="At least 8 characters"
              autoComplete={register ? 'new-password' : 'current-password'}
              required
            />
          </label>
          {error && <div role="alert">{error}</div>}
          <button disabled={busy}>
            {busy ? 'Please wait…' : register ? 'Create account' : 'Sign in'}{' '}
            <ArrowRight size={18} />
          </button>
          <p>
            {register ? 'Already registered? ' : 'New to SpendWise? '}
            <Link to={register ? '/login' : '/register'}>
              {register ? 'Sign in' : 'Create an account'}
            </Link>
          </p>
        </form>
      </main>
    </div>
  );
}
