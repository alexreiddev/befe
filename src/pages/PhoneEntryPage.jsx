import React, { useState } from 'react';
import { useApp } from '../AppContext.jsx';
import { PAGES } from '../constants.js';
import Layout from '../components/Layout.jsx';

export default function PhoneEntryPage() {
  const { loginPlayer, navigate, dispatch, showToast } = useApp();
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    const clean = phone.replace(/\D/g, '');
    if (clean.length < 10) {
      showToast('Enter a valid 10-digit number', 'warning');
      return;
    }
    setLoading(true);
    setTimeout(() => {
      const player = loginPlayer(clean);
      if (player) {
        navigate(PAGES.HUB, { replace: true });
      } else {
        dispatch({ type: 'SET_PENDING_PHONE', phone: clean });
        navigate(PAGES.REGISTRATION);
      }
      setLoading(false);
    }, 400);
  };

  return (
    <Layout title="Welcome" showBack showBottomBar={false}>
      <div className="page-center safe-bottom">
        <div className="auth-card">
          <div className="auth-icon">📱</div>
          <h2 className="auth-title">Enter Phone Number</h2>
          <p className="auth-sub">This is your Player ID — no passwords needed</p>
          <form onSubmit={handleSubmit} className="auth-form">
            <input
              type="tel"
              className="input-field"
              placeholder="10-digit mobile number"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              maxLength={10}
              inputMode="numeric"
              pattern="[0-9]*"
              autoFocus
            />
            <button
              type="submit"
              className="btn btn-primary btn-full no-select"
              disabled={loading || phone.replace(/\D/g, '').length < 10}
            >
              {loading ? '⟳ Checking...' : 'Continue →'}
            </button>
          </form>
          <p className="auth-note">First time? You'll be registered instantly ✨</p>
        </div>
      </div>
    </Layout>
  );
}
