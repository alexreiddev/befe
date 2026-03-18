import React, { useState } from 'react';
import { useApp } from '../AppContext.jsx';
import { PAGES, FOUNDERS_LIMIT } from '../constants.js';
import Layout from '../components/Layout.jsx';

export default function RegistrationPage() {
  const { state, registerPlayer, navigate, showToast } = useApp();
  const [name, setName] = useState('');
  const [referralCode, setReferralCode] = useState('');
  const [loading, setLoading] = useState(false);

  const phone = state.pendingPhone;
  const isFounder = state.players.length < FOUNDERS_LIMIT;
  const spotsLeft = FOUNDERS_LIMIT - state.players.length;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim() || name.trim().length < 2) {
      showToast('Enter your name (min 2 chars)', 'warning');
      return;
    }
    if (!phone) {
      navigate(PAGES.PHONE_ENTRY, { replace: true });
      return;
    }
    setLoading(true);
    setTimeout(() => {
      registerPlayer(phone, name.trim(), referralCode.trim().toUpperCase() || null);
      navigate(PAGES.HUB, { replace: true });
      setLoading(false);
    }, 500);
  };

  return (
    <Layout title="New Player" showBack showBottomBar={false}>
      <div className="page-center safe-bottom">
        <div className="auth-card">
          {isFounder && (
            <div className="founder-banner">
              🏆 Founders Club — {spotsLeft} spots left!<br />
              <small>Join now for a permanent 15% discount</small>
            </div>
          )}
          <div className="auth-icon">✨</div>
          <h2 className="auth-title">Create Your Profile</h2>
          <p className="auth-sub">Phone: +91 {phone}</p>
          <form onSubmit={handleSubmit} className="auth-form">
            <input
              type="text"
              className="input-field"
              placeholder="Your name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={30}
              autoFocus
            />
            <input
              type="text"
              className="input-field"
              placeholder="Referral code (optional)"
              value={referralCode}
              onChange={(e) => setReferralCode(e.target.value.toUpperCase())}
              maxLength={8}
            />
            <button
              type="submit"
              className="btn btn-primary btn-full no-select"
              disabled={loading || name.trim().length < 2}
            >
              {loading ? '⟳ Registering...' : `${isFounder ? '🏆 Join as Founder' : '🚀 Join GameZone'}`}
            </button>
          </form>
          <p className="auth-note">Free to join. Earns stamps. Levels up. 🎮</p>
        </div>
      </div>
    </Layout>
  );
}
