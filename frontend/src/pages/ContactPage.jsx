import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { API_URL } from '../config';

export default function ContactPage() {
  const { showLoader, hideLoader, showNotification } = useApp();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit() {
    if (!name) { showNotification('Please enter your name.'); return; }
    if (!email || !email.includes('@')) { showNotification('Please enter a valid email.'); return; }
    if (!message) { showNotification('Please enter your message.'); return; }

    setLoading(true);
    showLoader('Sending Inquiry...');
    try {
      const res = await fetch(`${API_URL}/contact`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, message }),
      });
      const data = await res.json();
      showNotification(data.message || 'Inquiry sent!');
      if (res.ok) { setName(''); setEmail(''); setMessage(''); }
    } catch {
      showNotification('Connection error. Please try again.');
    } finally {
      hideLoader();
      setLoading(false);
    }
  }

  return (
    <div id="contactPage">
      <div className="container" style={{ animation: 'fadeUp 1s ease' }}>
        <div style={{ maxWidth: '600px', margin: '6rem auto' }}>
          <div style={{ textAlign: 'center', marginBottom: '4rem' }}>
            <span className="hero-badge" style={{ color: 'var(--text-muted)', background: 'var(--bg-color)', border: '1px solid var(--border)', padding: '3px 12px', display: 'inline-block', borderRadius: '50px', fontSize: '0.68rem', letterSpacing: '3px', textTransform: 'uppercase' }}>Get In Touch</span>
            <h2 style={{ fontSize: '3rem', marginTop: '1rem' }}>Connect With Us</h2>
            <p style={{ color: 'var(--text-muted)', marginTop: '1rem' }}>Have a query or need a consultation? Our studio is here for you.</p>
          </div>
          <div className="form-group">
            <label>Full Name</label>
            <input type="text" id="contactName" placeholder="Jane Doe" value={name} onChange={e => setName(e.target.value)} />
          </div>
          <div className="form-group">
            <label>Email Address</label>
            <input type="email" id="contactEmail" placeholder="jane@example.com" value={email} onChange={e => setEmail(e.target.value)} />
          </div>
          <div className="form-group">
            <label>Your Message</label>
            <textarea id="contactMessage" style={{ minHeight: '150px', resize: 'none' }} placeholder="How can we help you?" value={message} onChange={e => setMessage(e.target.value)} />
          </div>
          <button className="submit-btn" id="contactSubmitBtn" onClick={handleSubmit} disabled={loading}>
            {loading ? 'Sending…' : 'Send Inquiry'}
          </button>
        </div>
      </div>
    </div>
  );
}
