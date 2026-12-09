
import React, { useEffect, useState } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from './firebase';

import Welcome from './pages/Welcome';
import Signup from './pages/Signup';
import Login from './pages/Login';
import Home from './pages/Home';
import Cart from './pages/Cart';
import About from './pages/About';
import Contact from './pages/Contact';
import AddProduct from './pages/AddProduct';
import MainLayout from './components/MainLayout';
import Checkout from './pages/Checkout';
import MyOrders from './pages/MyOrders';
import AdminOrders from './pages/AdminOrders';
import ProductDetails from './pages/ProductDetails';
import Wishlist from './pages/Wishlist';
import Profile from './pages/Profile';

const ProtectedRoute = ({ user, children }) => {
  const location = useLocation();

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
};

const AdminRoute = ({ user, children }) => {
  const [checking, setChecking] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    let active = true;

    const checkAdmin = async () => {
      if (!user) {
        setIsAdmin(false);
        setChecking(false);
        return;
      }

      setChecking(true);

      try {
        const tokenResult = await user.getIdTokenResult(true);

        if (active) {
          setIsAdmin(tokenResult.claims.admin === true);
        }
      } catch (error) {
        console.error('Admin verification failed:', error);

        if (active) {
          setIsAdmin(false);
        }
      } finally {
        if (active) {
          setChecking(false);
        }
      }
    };

    checkAdmin();

    return () => {
      active = false;
    };
  }, [user]);

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (checking) {
    return <h3 style={{ textAlign: 'center', marginTop: '100px' }}>
      Verifying admin access...
    </h3>;
  }

  if (!isAdmin) {
    return <Navigate to="/home" replace />;
  }

  return children;
};

const App = () => {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthLoading(false);
    });

    return () => unsubscribe();
  }, []);

  // Wait until Firebase restores the authentication session
  if (authLoading) {
    return <h3 style={{ textAlign: 'center', marginTop: '100px' }}>Checking login...</h3>;
  }

  return (
    <Routes>
      <Route path="/" element={<Welcome />} />
      <Route path="/signup" element={<Signup />} />
      <Route path="/login" element={<Login />} />

      <Route element={<MainLayout user={user} />}>
        <Route
          path="/home"
          element={
            <ProtectedRoute user={user}>
              <Home />
            </ProtectedRoute>
          }
        />
         <Route
  path="/product/:id"
  element={
    <ProtectedRoute user={user}>
      <ProductDetails />
    </ProtectedRoute>
  }
/>
        <Route
          path="/about"
          element={
            <ProtectedRoute user={user}>
              <About />
            </ProtectedRoute>
          }
        />

        <Route
          path="/contact"
          element={
            <ProtectedRoute user={user}>
              <Contact />
            </ProtectedRoute>
          }
        />

        <Route
          path="/cart"
          element={
            <ProtectedRoute user={user}>
              <Cart />
            </ProtectedRoute>
          }
        />
      <Route
  path="/checkout"
  element={
    <ProtectedRoute user={user}>
      <Checkout />
    </ProtectedRoute>
  }
/>
           <Route
  path="/my-orders"
  element={
    <ProtectedRoute user={user}>
      <MyOrders />
    </ProtectedRoute>
  }
/>
                   <Route
  path="/wishlist"
  element={
    <ProtectedRoute user={user}>
      <Wishlist />
    </ProtectedRoute>
  }
/>
     <Route
  path="/profile"
  element={
    <ProtectedRoute user={user}>
      <Profile />
    </ProtectedRoute>
  }
/>
        <Route
          path="/add-product"
          element={
            <AdminRoute user={user}>
              <AddProduct />
            </AdminRoute>
          }
        />
        <Route
  path="/admin-orders"
  element={
    <AdminRoute user={user}>
      <AdminOrders />
    </AdminRoute>
  }
/>
      </Route>

      <Route path="*" element={<Navigate to="/signup" replace />} />
    </Routes>
  );
};

export default App;
