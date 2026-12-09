import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import './Login.css';
import { auth } from '../firebase';
import { signInWithEmailAndPassword } from 'firebase/auth';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const navigate = useNavigate();
const handleLogin = async (e) => {
  e.preventDefault();
  setError('');

  if (!email.trim() || !password) {
    setError('Please enter both email and password.');
    return;
  }

  setLoading(true);

  try {
    const userCredential = await signInWithEmailAndPassword(
      auth,
      email.trim(),
      password
    );

    const user = userCredential.user;

    // Refresh Firebase token and get updated admin claims
    const tokenResult = await user.getIdTokenResult(true);
    console.log('ADMIN TOKEN:', tokenResult.token);
    // TEMPORARY: Print Firebase ID token
 

    if (tokenResult.claims.admin === true) {
      navigate('/add-product');
    } else {
      navigate('/home');
    }
  } catch (err) {
    let message = 'Login failed. Please try again.';

    if (err.code === 'auth/user-not-found') {
      message = 'No account found with this email.';
    } else if (
      err.code === 'auth/wrong-password' ||
      err.code === 'auth/invalid-credential'
    ) {
      message = 'Incorrect email or password.';
    } else if (err.code === 'auth/invalid-email') {
      message = 'Please enter a valid email address.';
    } else if (err.code === 'auth/too-many-requests') {
      message = 'Too many attempts. Please try again later.';
    }

    setError(message);
  } finally {
    setLoading(false);
  }
};
  
  return (
    <div className="input1">
      <form onSubmit={handleLogin} autoComplete="off">
        <h3>LOG IN</h3>

        <div className="form-group">
          <label htmlFor="email">Email Address</label>

          <div className="login-input-wrapper">
            <input
              id="email"
              name="login-email"
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setError('');
              }}
              placeholder="Enter your email"
              autoComplete="off"
              required
            />

            <button
  type="button"
  className="input-action-btn"
  onClick={() => {
    setEmail('');
    setError('');
  }}
  aria-label="Clear email"
  title="Clear email"
>
  ×
</button>
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="password">Password</label>

          <div className="login-input-wrapper">
            <input
              id="password"
              name="login-password"
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                setError('');
              }}
              placeholder="Enter your password"
              autoComplete="new-password"
              required
            />

            <button
  type="button"
  className="input-action-btn"
  onClick={() => {
    setPassword('');
    setError('');
  }}
  aria-label="Clear password"
  title="Clear password"
>
  ×
</button>

            <button
              type="button"
              className="password-toggle-btn"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              title={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? 'Hide' : 'Show'}
            </button>
          </div>
        </div>

        {error && (
          <p className="login-error" role="alert">
            {error}
          </p>
        )}

        <button type="submit" disabled={loading}>
          {loading ? 'Logging in...' : 'Login'}
        </button>

        <p>
          Don't have an account? <Link to="/signup">Sign up</Link>
        </p>

        <p className="terms">
          By logging in, you agree to our{' '}
          <Link to="/terms">Terms of Service</Link> and{' '}
          <Link to="/privacy">Privacy Policy</Link>.
        </p>
      </form>
    </div>
  );
};

export default Login;