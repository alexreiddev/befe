import React, { useState } from 'react';
import { useApp } from '../AppContext.jsx';
import { PAGES, FOUNDERS_DISCOUNT } from '../constants.js';
import { formatINR } from '../storage.js';
import Layout from '../components/Layout.jsx';

export default function ProfilePage() {
  const { state, deleteAccount, resetNav, showModal, showToast, dispatch } = useApp();
  const player = state.currentPlayer;
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deletePhrase, setDeletePhrase] = useState('');

  if (!player) return null;

  const mySessions = state.sessions.filter((s) => s.playerId === player.id);
  const myOrders = state.orders.filter((o) => o.playerId === player.id);
  const totalOrderSpend = myOrders.reduce((s, o) => s + o.total, 0);

  const handleLogout = () => {
    dispatch({ type: 'SET_PLAYER', player: null });
    resetNav(PAGES.WELCOME);
    showToast('Logged out. See you soon! 👋');
  };

  const handleDeleteRequest = () => {
    setShowDeleteConfirm(true);
  };

  const handleDeleteConfirm = () => {
    if (deletePhrase !== 'DELETE') {
      showToast('Type DELETE to confirm', 'warning');
      return;
    }
    deleteAccount();
  };

  const effectiveDiscount = player.isFounder
    ? FOUNDERS_DISCOUNT
    : (player.referralDiscount || 0) / 100;

  return (
    <Layout title="My Profile" showBack showBottomBar>
      <div className="profile-page safe-bottom">
        <div className="profile-hero">
          <div className="profile-avatar">{player.name.charAt(0).toUpperCase()}</div>
          <h2 className="profile-name">{player.name}</h2>
          <div className="profile-phone">📱 +91 {player.phone}</div>
          <div className="profile-badges">
            {player.isFounder && <span className="badge badge-founder">🏆 Founder</span>}
            {effectiveDiscount > 0 && (
              <span className="badge badge-discount">{(effectiveDiscount * 100).toFixed(0)}% Discount</span>
            )}
          </div>
        </div>

        <div className="profile-stats-grid">
          <div className="profile-stat">
            <div className="ps-val">{player.stamps}</div>
            <div className="ps-lbl">Stamps</div>
          </div>
          <div className="profile-stat">
            <div className="ps-val">{player.visitCount}</div>
            <div className="ps-lbl">Visits</div>
          </div>
          <div className="profile-stat">
            <div className="ps-val">{formatINR(player.lifetimeSpend)}</div>
            <div className="ps-lbl">Sessions</div>
          </div>
          <div className="profile-stat">
            <div className="ps-val">{formatINR(totalOrderSpend)}</div>
            <div className="ps-lbl">Food</div>
          </div>
        </div>

        <div className="profile-section">
          <h3 className="section-title">Referral Program</h3>
          <div className="referral-box">
            <div className="referral-code-display">{player.referralCode}</div>
            <div className="referral-stats">
              <span>👥 {player.referralCount || 0} friends referred</span>
              <span>🎁 {player.referralDiscount || 0}% earned</span>
            </div>
            <button
              className="btn btn-secondary no-select"
              onClick={() => {
                const text = `Join GameZone Cafe with my code ${player.referralCode} and get a bonus! 🎮`;
                navigator.clipboard?.writeText(text).then(() => showToast('Referral link copied!')).catch(() => showToast('Code: ' + player.referralCode));
              }}
            >
              📋 Copy Referral Code
            </button>
          </div>
        </div>

        <div className="profile-section">
          <h3 className="section-title">Account</h3>
          <div className="profile-info-row">
            <span>Member Since</span>
            <span>{new Date(player.registeredAt).toLocaleDateString('en-IN')}</span>
          </div>
          <div className="profile-info-row">
            <span>Free Hours Earned</span>
            <span>{player.freeHoursEarned}</span>
          </div>
          <div className="profile-info-row">
            <span>Total Sessions</span>
            <span>{mySessions.length}</span>
          </div>
          <div className="profile-info-row">
            <span>Total Orders</span>
            <span>{myOrders.length}</span>
          </div>
        </div>

        <div className="profile-actions">
          <button className="btn btn-secondary btn-full no-select" onClick={handleLogout}>
            🚪 Logout
          </button>
          <button className="btn btn-danger-outline btn-full no-select" onClick={handleDeleteRequest}>
            🗑️ Delete Account
          </button>
        </div>

        {showDeleteConfirm && (
          <div className="delete-confirm-section">
            <div className="delete-warning">
              ⚠️ <strong>This is irreversible.</strong> All your stamps, sessions, and data will be permanently deleted.
            </div>
            <p className="delete-instruction">Type <strong>DELETE</strong> to confirm:</p>
            <input
              type="text"
              className="input-field"
              placeholder="Type DELETE"
              value={deletePhrase}
              onChange={(e) => setDeletePhrase(e.target.value)}
            />
            <div className="delete-actions">
              <button className="btn btn-ghost no-select" onClick={() => { setShowDeleteConfirm(false); setDeletePhrase(''); }}>
                Cancel
              </button>
              <button
                className="btn btn-danger no-select"
                disabled={deletePhrase !== 'DELETE'}
                onClick={handleDeleteConfirm}
              >
                Delete Forever
              </button>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}
