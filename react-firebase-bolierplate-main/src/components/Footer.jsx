
import React from 'react';
import { Link } from 'react-router-dom';
import './Footer.css';

const Footer = () => {
  return (
    <footer className="footer">

      <div className="footer-main">

        {/* Brand */}
        <div className="footer-brand">
          <h2>Akhil's <span>Trendszz</span></h2>
          <p>
            Discover your style. Explore the latest fashion,
            find your favourites and enjoy shopping with us.
          </p>

          <div className="footer-socials">
            <a
              href="https://www.instagram.com/trendszz.akhil/"
              target="_blank"
              rel="noreferrer"
            >
              Instagram
            </a>

            <a
              href="https://www.youtube.com/results?search_query=Akhil+Edits"
              target="_blank"
              rel="noreferrer"
            >
              YouTube
            </a>
          </div>
        </div>

        {/* Shop */}
        <div className="footer-column">
          <h3>Shop</h3>
          <Link to="/home">All Products</Link>
          <Link to="/home">Men's Collection</Link>
          <Link to="/home">Women's Collection</Link>
          <Link to="/home">New Arrivals</Link>
        </div>

        {/* Customer Support */}
        <div className="footer-column">
          <h3>Customer Support</h3>
          <Link to="/contact">Contact Us</Link>
          <Link to="/about">About Us</Link>
          <Link to="/my-orders">My Orders</Link>
          <Link to="/wishlist">My Wishlist</Link>
        </div>

        {/* Quick Links */}
        <div className="footer-column">
          <h3>Quick Links</h3>
          <Link to="/cart">Shopping Cart</Link>
          <Link to="/home">Continue Shopping</Link>
          <Link to="/checkout">Checkout</Link>
        </div>

      </div>

      <div className="footer-bottom">
        <p>
          © {new Date().getFullYear()} Akhil's Trendszz.
          All rights reserved.
        </p>
        <span>Designed with ♥ for fashion lovers</span>
      </div>

    </footer>
  );
};

export default Footer;
