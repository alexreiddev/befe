import React from 'react';
import { useApp } from '../AppContext.jsx';
import { PAGES } from '../constants.js';
import Toast from '../components/Toast.jsx';

export default function WelcomePage() {
  const { navigate } = useApp();

  return (
    <div className="welcome-page safe-top safe-bottom">
      <div className="welcome-hero">
        <div className="welcome-logo">🎮</div>
        <h1 className="welcome-title">GameZone</h1>
        <p className="welcome-sub">NFC Powered Gaming Cafe</p>
        <div className="welcome-divider" />
        <p className="welcome-desc">
          Tap your table's NFC tag or enter below.<br />
          No passwords. No forms. Just play.
        </p>
      </div>

      <div className="welcome-actions">
        <button
          className="btn btn-primary btn-xl no-select"
          onClick={() => navigate(PAGES.PHONE_ENTRY)}
        >
          🚀 Enter Phone to Start
        </button>
        <button
          className="btn btn-ghost no-select"
          onClick={() => navigate(PAGES.STAFF_LOGIN)}
        >
          🔐 Staff Login
        </button>
      </div>

      <div className="welcome-features">
        <div className="feature-chip">⚡ Instant Login</div>
        <div className="feature-chip">🏆 Founders Club</div>
        <div className="feature-chip">🍽️ Food Orders</div>
        <div className="feature-chip">🏅 Loyalty Stamps</div>
      </div>
      <Toast />
    </div>
  );
}
