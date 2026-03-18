import React from 'react';
import { useApp } from '../AppContext.jsx';
import { PAGES, FOUNDERS_DISCOUNT } from '../constants.js';
import Layout from '../components/Layout.jsx';
import { formatDuration } from '../storage.js';

export default function HubPage() {
  const { state, navigate, resetNav } = useApp();
  const player = state.currentPlayer;
  const activeSession = state.sessions.find((s) => s.playerId === player?.id && s.status === 'active');

  if (!player) return null;

  const HUB_BUTTONS = [
    { label: activeSession ? 'Session Active ▶' : 'Start Session', icon: '⏱️', page: PAGES.SESSION, color: 'hub-btn-primary' },
    { label: 'Order Food', icon: '🍽️', page: PAGES.ORDER_FOOD, color: 'hub-btn-orange' },
    { label: 'My Orders', icon: '📋', page: PAGES.MY_ORDERS, color: 'hub-btn-blue' },
    { label: 'My Stamps', icon: '🏅', page: PAGES.MY_STAMPS, color: 'hub-btn-gold' },
    { label: 'Community', icon: '👥', page: PAGES.COMMUNITY, color: 'hub-btn-teal' },
    { label: 'Feedback', icon: '💬', page: PAGES.FEEDBACK, color: 'hub-btn-pink' },
  ];

  return (
    <Layout showBottomBar>
      <div className="hub-page safe-top">
        <div className="hub-header">
          <div className="hub-greeting">
            <span className="hub-wave">👋</span>
            <div>
              <h2 className="hub-name">{player.name}</h2>
              <div className="hub-badges">
                {player.isFounder && <span className="badge badge-founder">🏆 Founder</span>}
                <span className="badge badge-stamps">🏅 {player.stamps} stamps</span>
                <span className="badge badge-visits">👁 {player.visitCount} visits</span>
              </div>
            </div>
          </div>
          {activeSession && (
            <div className="session-live-chip" onClick={() => navigate(PAGES.SESSION)}>
              <span className="live-dot" /> Session Live
            </div>
          )}
        </div>

        {player.isFounder && (
          <div className="founder-strip">
            🏆 Founders Club — 15% discount on every session!
          </div>
        )}

        <div className="hub-grid">
          {HUB_BUTTONS.map((btn) => (
            <button
              key={btn.page}
              className={`hub-btn ${btn.color} no-select`}
              onClick={() => navigate(btn.page)}
            >
              <span className="hub-btn-icon">{btn.icon}</span>
              <span className="hub-btn-label">{btn.label}</span>
            </button>
          ))}
        </div>

        <div className="hub-stats">
          <div className="stat-card">
            <div className="stat-value">₹{Math.round(player.lifetimeSpend)}</div>
            <div className="stat-label">Lifetime Spend</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">{player.stamps % 10}/10</div>
            <div className="stat-label">To Free Hour</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">{player.referralCount || 0}</div>
            <div className="stat-label">Referrals</div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
