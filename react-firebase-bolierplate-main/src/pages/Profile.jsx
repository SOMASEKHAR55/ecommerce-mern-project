
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { updateProfile } from 'firebase/auth';
import { auth } from '../firebase';
import './Profile.css';

const Profile = () => {
  const user = auth.currentUser;

  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  const [formData, setFormData] = useState({
    name: user?.displayName || '',
    email: user?.email || '',
    phone: '',
    address: '',
    city: '',
    state: '',
    pincode: ''
  });

  useEffect(() => {
    if (!user) return;

    const savedAddress = JSON.parse(
      localStorage.getItem(`profile_${user.uid}`) || '{}'
    );

    setFormData({
      name: user.displayName || '',
      email: user.email || '',
      phone: savedAddress.phone || '',
      address: savedAddress.address || '',
      city: savedAddress.city || '',
      state: savedAddress.state || '',
      pincode: savedAddress.pincode || ''
    });
  }, [user]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  const handleSave = async (e) => {
    e.preventDefault();

    if (!user) return;

    setSaving(true);
    setMessage('');

    try {
      await updateProfile(user, {
        displayName: formData.name.trim()
      });

      localStorage.setItem(
        `profile_${user.uid}`,
        JSON.stringify({
          phone: formData.phone,
          address: formData.address,
          city: formData.city,
          state: formData.state,
          pincode: formData.pincode
        })
      );

      setEditing(false);
      setMessage('Profile updated successfully!');
    } catch (error) {
      console.error('Profile update error:', error);
      setMessage('Unable to update profile. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  if (!user) {
    return <div className="profile-container">Please login to view your profile.</div>;
  }

  const initial = (formData.name || formData.email || 'U')
    .charAt(0)
    .toUpperCase();

  return (
    <div className="profile-container">

      <div className="profile-heading">
        <span className="profile-eyebrow">MY ACCOUNT</span>
        <h1>My Profile</h1>
        <p>Manage your personal information and shopping activities.</p>
      </div>

      <div className="profile-layout">

        <aside className="profile-sidebar">
          <div className="profile-avatar">{initial}</div>

          <h2>{formData.name || 'Customer'}</h2>
          <p>{formData.email}</p>

          <div className="profile-sidebar-divider" />

          <Link to="/profile" className="profile-nav-link active">
            <span>👤</span> My Profile
          </Link>

          <Link to="/my-orders" className="profile-nav-link">
            <span>📦</span> My Orders
          </Link>

          <Link to="/wishlist" className="profile-nav-link">
            <span>❤️</span> My Wishlist
          </Link>

          <Link to="/cart" className="profile-nav-link">
            <span>🛒</span> My Cart
          </Link>
        </aside>

        <main className="profile-main">

          <div className="profile-card">
            <div className="profile-card-header">
              <div>
                <h2>Personal Information</h2>
                <p>Your basic account details</p>
              </div>

              {!editing && (
                <button
                  className="profile-edit-btn"
                  onClick={() => {
                    setMessage('');
                    setEditing(true);
                  }}
                >
                  ✏️ Edit Profile
                </button>
              )}
            </div>

            {message && (
              <div className="profile-message">{message}</div>
            )}

            <form onSubmit={handleSave}>
              <div className="profile-form-grid">

                <div className="profile-field">
                  <label>Full Name</label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    disabled={!editing}
                    required
                  />
                </div>

                <div className="profile-field">
                  <label>Email Address</label>
                  <input
                    type="email"
                    value={formData.email}
                    disabled
                  />
                  <small>Email cannot be edited here.</small>
                </div>

                <div className="profile-field">
                  <label>Phone Number</label>
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    disabled={!editing}
                    placeholder="Enter phone number"
                  />
                </div>

              </div>

              <div className="profile-section-divider" />

              <div className="profile-address-heading">
                <div>
                  <h2>Saved Address</h2>
                  <p>Your delivery address</p>
                </div>
                <span>📍</span>
              </div>

              <div className="profile-form-grid">

                <div className="profile-field full-width">
                  <label>Street Address</label>
                  <textarea
                    name="address"
                    value={formData.address}
                    onChange={handleChange}
                    disabled={!editing}
                    placeholder="House number, street, area"
                    rows="3"
                  />
                </div>

                <div className="profile-field">
                  <label>City</label>
                  <input
                    type="text"
                    name="city"
                    value={formData.city}
                    onChange={handleChange}
                    disabled={!editing}
                    placeholder="Enter city"
                  />
                </div>

                <div className="profile-field">
                  <label>State</label>
                  <input
                    type="text"
                    name="state"
                    value={formData.state}
                    onChange={handleChange}
                    disabled={!editing}
                    placeholder="Enter state"
                  />
                </div>

                <div className="profile-field">
                  <label>PIN Code</label>
                  <input
                    type="text"
                    name="pincode"
                    value={formData.pincode}
                    onChange={handleChange}
                    disabled={!editing}
                    placeholder="Enter PIN code"
                  />
                </div>

              </div>

              {editing && (
                <div className="profile-actions">
                  <button
                    type="button"
                    className="profile-cancel-btn"
                    onClick={() => {
                      const savedAddress = JSON.parse(
                        localStorage.getItem(`profile_${user.uid}`) || '{}'
                      );

                      setFormData({
                        name: user.displayName || '',
                        email: user.email || '',
                        phone: savedAddress.phone || '',
                        address: savedAddress.address || '',
                        city: savedAddress.city || '',
                        state: savedAddress.state || '',
                        pincode: savedAddress.pincode || ''
                      });

                      setEditing(false);
                      setMessage('');
                    }}
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    className="profile-save-btn"
                    disabled={saving}
                  >
                    {saving ? 'Saving...' : 'Save Changes'}
                  </button>
                </div>
              )}

            </form>
          </div>

          <div className="profile-quick-links">
            <Link to="/my-orders" className="profile-quick-card">
              <span>📦</span>
              <div>
                <h3>My Orders</h3>
                <p>Track and view your orders</p>
              </div>
              <strong>→</strong>
            </Link>

            <Link to="/wishlist" className="profile-quick-card">
              <span>❤️</span>
              <div>
                <h3>My Wishlist</h3>
                <p>View your saved products</p>
              </div>
              <strong>→</strong>
            </Link>
          </div>

        </main>
      </div>
    </div>
  );
};

export default Profile;
