import React, { useState } from 'react';
import { auth, provider } from '../firebase';
import {
  createUserWithEmailAndPassword,
  signInWithPopup,
  updateProfile
} from 'firebase/auth';
import { useNavigate, Link } from 'react-router-dom';
import './Signup.css';

const Signup = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const navigate = useNavigate();

  const handleSignup = async (e) => {
    e.preventDefault();
    setError('');

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();

    if (!trimmedName || !trimmedEmail || !password) {
      setError('Please fill in all fields.');
      return;
    }

    if (trimmedName.length < 3) {
      setError('Full name must contain at least 3 characters.');
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError('Please enter a valid email address.');
      return;
    }

    if (password.length < 6) {
      setError('Password must contain at least 6 characters.');
      return;
    }

    setLoading(true);

    try {
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        trimmedEmail,
        password
      );

      await updateProfile(userCredential.user, {
        displayName: trimmedName
      });

      navigate('/home');
    } catch (err) {
      let message = 'Signup failed. Please try again.';

      if (err.code === 'auth/email-already-in-use') {
        message = 'This email is already registered. Please log in.';
      } else if (err.code === 'auth/invalid-email') {
        message = 'Please enter a valid email address.';
      } else if (err.code === 'auth/weak-password') {
        message = 'Please choose a stronger password.';
      } else if (err.code === 'auth/network-request-failed') {
        message = 'Network error. Please check your internet connection.';
      }

      setError(message);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignup = async () => {
    setError('');
    setLoading(true);

    try {
      await signInWithPopup(auth, provider);
      navigate('/home');
    } catch (err) {
      let message = 'Google signup failed. Please try again.';

      if (err.code === 'auth/popup-closed-by-user') {
        message = 'Google sign-in was cancelled.';
      } else if (err.code === 'auth/account-exists-with-different-credential') {
        message = 'An account already exists with this email using another sign-in method.';
      }

      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="signup-page">
      <div className="signup-box">
        <h2>Create an account</h2>

        <form onSubmit={handleSignup} autoComplete="off">

          <label htmlFor="signup-name">Full Name</label>

          <div className="signup-input-wrapper">
            <input
              id="signup-name"
              name="signup-full-name"
              type="text"
              placeholder="Enter your full name"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                setError('');
              }}
              autoComplete="off"
              required
            />

            <button
  type="button"
  className="signup-clear-btn"
  onClick={() => {
    setName('');
    setError('');
  }}
  aria-label="Clear name"
>
  ×
</button>
          </div>

          <label htmlFor="signup-email">Email address</label>

          <div className="signup-input-wrapper">
            <input
              id="signup-email"
              name="signup-email"
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setError('');
              }}
              autoComplete="off"
              required
            />

            <button
  type="button"
  className="signup-clear-btn"
  onClick={() => {
    setEmail('');
    setError('');
  }}
  aria-label="Clear email"
>
  ×
</button>
          </div>

          <label htmlFor="signup-password">Password</label>

          <div className="signup-input-wrapper">
            <input
              id="signup-password"
              name="signup-new-password"
              type={showPassword ? 'text' : 'password'}
              placeholder="Create a password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                setError('');
              }}
              autoComplete="new-password"
              required
            />

            <button
  type="button"
  className="signup-clear-btn"
  onClick={() => {
    setPassword('');
    setError('');
  }}
  aria-label="Clear password"
>
  ×
</button>

            <button
              type="button"
              className="signup-password-toggle"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? 'Hide' : 'Show'}
            </button>
          </div>

          {error && (
            <p className="signup-error" role="alert">
              {error}
            </p>
          )}

          <button
            type="submit"
            className="continue-button"
            disabled={loading}
          >
            {loading ? 'Creating account...' : 'Continue'}
          </button>
        </form>

        <p className="login-link">
          Already have an account? <Link to="/login">LOGIN</Link>
        </p>

        <div className="divider">
          <span>OR</span>
        </div>

        <button
          type="button"
          className="google-btn"
          onClick={handleGoogleSignup}
          disabled={loading}
        >
          <img
            src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg"
            alt="Google"
          />
          {loading ? 'Please wait...' : 'Continue with Google'}
        </button>
      </div>
    </div>
  );
};

export default Signup;