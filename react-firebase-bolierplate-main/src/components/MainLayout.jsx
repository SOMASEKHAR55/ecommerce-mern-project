
import React, { useEffect, useState } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import Navbar from './Navbar';
import Footer from './Footer';

const MainLayout = ({ user }) => {
  const storageKey = user?.uid || 'guest';

  const [cart, setCart] = useState([]);
  const [wishlist, setWishlist] = useState([]);
  const [loadedUser, setLoadedUser] = useState(null);

  const navigate = useNavigate();

  // Load saved data for the current user
  useEffect(() => {
    const savedCart = localStorage.getItem(`cart_${storageKey}`);
    const savedWishlist = localStorage.getItem(`wishlist_${storageKey}`);

    try {
      setCart(savedCart ? JSON.parse(savedCart) : []);
      setWishlist(savedWishlist ? JSON.parse(savedWishlist) : []);
    } catch (error) {
      console.error('Unable to load saved shopping data:', error);
      setCart([]);
      setWishlist([]);
    }

    setLoadedUser(storageKey);
  }, [storageKey]);

  // Save cart and wishlist whenever they change
  useEffect(() => {
    if (loadedUser !== storageKey) return;

    localStorage.setItem(`cart_${storageKey}`, JSON.stringify(cart));
    localStorage.setItem(`wishlist_${storageKey}`, JSON.stringify(wishlist));
  }, [cart, wishlist, storageKey, loadedUser]);

  const totalCartQuantity = cart.reduce(
    (total, item) => total + (item.quantity || 1),
    0
  );

  const goToCartPage = () => {
    navigate('/cart');
  };

  return (
    <>
      <Navbar
        cartCount={totalCartQuantity}
        onCartClick={goToCartPage}
        user={user}
      />

      <Outlet context={{ cart, setCart, wishlist, setWishlist }} />

      <Footer />
    </>
  );
};

export default MainLayout;
