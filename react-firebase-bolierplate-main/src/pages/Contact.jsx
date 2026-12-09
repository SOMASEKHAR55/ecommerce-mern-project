
import React, { useState } from 'react';
import './Contact.css';
import API_BASE_URL from '../api';

const Contact = () => {
  const [form, setForm] = useState({
    name: '',
    email: '',
    message: ''
  });

  const [loading, setLoading] = useState(false);
  const [response, setResponse] = useState({
    text: '',
    success: false
  });

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });

    setResponse({ text: '', success: false });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setResponse({ text: '', success: false });

    if (!form.name.trim() || !form.email.trim() || !form.message.trim()) {
      setResponse({
        text: 'Please fill in all fields.',
        success: false
      });
      return;
    }

    try {
      setLoading(true);

      const res = await fetch(`${API_BASE_URL}/api/contact`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(form)
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || 'Message could not be sent.');
      }

      setResponse({
        text: data.message,
        success: true
      });

      setForm({ name: '', email: '', message: '' });

    } catch (error) {
      setResponse({
        text: error.message || 'Something went wrong. Please try again.',
        success: false
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="contact-page">
      <div className="contact-container">

        <div className="contact-heading">
          <span className="contact-eyebrow">WE'RE HERE FOR YOU</span>
          <h1>Let's Start a Conversation</h1>
          <p>
            Have a question, need assistance, or simply want to share your
            feedback? We'd love to hear from you.
          </p>
        </div>

        <div className="contact-layout">

          <div className="contact-info">
            <div className="contact-info-content">
              <span className="contact-small-title">GET IN TOUCH</span>
              <h2>We'd Love to Hear From You.</h2>
              <p className="contact-info-description">
                Your experience matters to us. Our team is always happy
                to help you with your shopping journey.
              </p>

              <div className="contact-info-item">
                <div className="contact-info-icon">✉</div>
                <div>
                  <h4>Email Us</h4>
                  <p>vsomasekhar2005@gmail.com</p>
                </div>
              </div>

              <div className="contact-info-item">
                <div className="contact-info-icon">♡</div>
                <div>
                  <h4>Customer Support</h4>
                  <p>We're happy to assist with your queries.</p>
                </div>
              </div>

              <div className="contact-info-item">
                <div className="contact-info-icon">✦</div>
                <div>
                  <h4>Your Feedback Matters</h4>
                  <p>Helping us make your experience better.</p>
                </div>
              </div>
            </div>

            <div className="contact-info-bottom">
              <span>AKHIL'S TRENDSZZ</span>
              <p>Style. Quality. Confidence.</p>
            </div>
          </div>

          <div className="contact-form-section">
            <span className="contact-form-label">SEND US A MESSAGE</span>
            <h2>How Can We Help?</h2>
            <p className="contact-form-description">
              Fill in the details below and we'll be glad to assist you.
            </p>

            <form onSubmit={handleSubmit}>
              <div className="contact-field">
                <label htmlFor="contact-name">Your Name</label>
                <input
                  id="contact-name"
                  type="text"
                  name="name"
                  placeholder="Enter your full name"
                  value={form.name}
                  onChange={handleChange}
                />
              </div>

              <div className="contact-field">
                <label htmlFor="contact-email">Email Address</label>
                <input
                  id="contact-email"
                  type="email"
                  name="email"
                  placeholder="Enter your email address"
                  value={form.email}
                  onChange={handleChange}
                />
              </div>

              <div className="contact-field">
                <label htmlFor="contact-message">Your Message</label>
                <textarea
                  id="contact-message"
                  name="message"
                  rows="5"
                  placeholder="Write your message here..."
                  value={form.message}
                  onChange={handleChange}
                />
              </div>

              <button type="submit" disabled={loading}>
                {loading ? 'Sending Message...' : 'Send Message'}
                {!loading && <span> →</span>}
              </button>
            </form>

            {response.text && (
              <p className={response.success ? 'contact-success' : 'contact-error'}>
                {response.text}
              </p>
            )}

            <p className="contact-form-note">
              We appreciate you choosing Akhil's Trendszz.
            </p>
          </div>

        </div>
      </div>
    </section>
  );
};

export default Contact;
