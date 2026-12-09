import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { signOut } from 'firebase/auth';
import { auth } from '../firebase';
import './Navbar.css';

const Navbar = ({ cartCount = 0, onCartClick, user }) => {
  const navigate = useNavigate();
  const [loggingOut, setLoggingOut] = useState(false);
const [isAdmin, setIsAdmin] = useState(false);

useEffect(() => {
  let active = true;

  const checkAdmin = async () => {
    if (!user) {
      setIsAdmin(false);
      return;
    }

    try {
       const tokenResult = await user.getIdTokenResult(true);

      if (active) {
        setIsAdmin(tokenResult.claims.admin === true);
      }
    } catch (error) {
      if (active) {
        setIsAdmin(false);
      }
    }
  };

  checkAdmin();

  return () => {
    active = false;
  };
}, [user]);
  const displayName =
    user?.displayName ||
    user?.email?.split('@')[0] ||
    'User';

  const handleLogout = async () => {
    if (loggingOut) return;

    setLoggingOut(true);

    try {
      await signOut(auth);
      navigate('/login');
    } catch (error) {
      alert('Error logging out: ' + error.message);
    } finally {
      setLoggingOut(false);
    }
  };

  return (
    <nav className="navbar">
      <div className="navbar-logo">🛍️Akhil's Trendszz</div>

      <div className="navbar-links">
        <p>Welcome {displayName}</p>

        <Link to="/home">Home</Link>
        <Link to="/about">About</Link>
        <Link to="/contact">Contact</Link>

        <Link to="/profile">👤 My Profile</Link>
        {isAdmin && <Link to="/admin-orders">Manage Orders</Link>}
        {isAdmin && <Link to="/add-product">Add Product</Link>}

        <button
          className="logout-button"
          onClick={handleLogout}
          disabled={loggingOut}
        >
          {loggingOut ? 'Logging out...' : 'Logout'}
        </button>

        <button
          className="cart-btn"
          onClick={onCartClick}
          aria-label={`Open cart with ${cartCount} items`}
        >
          Cart ({cartCount})
        </button>
      </div>
    </nav>
  );
};

export default Navbar;