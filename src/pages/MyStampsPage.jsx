import React from 'react';
import { useApp } from '../AppContext.jsx';
import { STAMPS_PER_FREE_HOUR } from '../constants.js';
import Layout from '../components/Layout.jsx';

export default function MyStampsPage() {
  const { state, showModal } = useApp();
  const player = state.currentPlayer;
  if (!player) return null;

  const stamps = player.stamps;
  const currentCycle = stamps % STAMPS_PER_FREE_HOUR;
  const completedCycles = Math.floor(stamps / STAMPS_PER_FREE_HOUR);
  const freeHoursAvailable = player.freeHoursEarned - (player.freeHoursUsed || 0);

  const handleRedeem = () => {
    if (freeHoursAvailable < 1) {
      showModal({ icon: '🏅', title: 'Not Enough Stamps', message: `You need ${STAMPS_PER_FREE_HOUR - currentCycle} more stamp(s) to earn a free hour.` });
      return;
    }
    showModal({
      icon: '🎁',
      title: 'Redeem Free Hour',
      message: 'Show this to staff at the counter to redeem your free hour.',
      content: (
        <div className="redeem-code">
          FREE-{player.referralCode}-{freeHoursAvailable}HR
        </div>
      ),
      actions: [{ label: 'Got it!', variant: 'btn-primary' }],
    });
  };

  return (
    <Layout title="My Stamps" showBack showBottomBar>
      <div className="stamps-page safe-bottom">
        <div className="stamps-hero">
          <div className="stamps-count">{stamps}</div>
          <div className="stamps-label">Total Stamps Collected</div>
          {player.isFounder && <div className="founder-chip">🏆 Founders Club Member</div>}
        </div>

        <div className="stamp-card">
          <div className="stamp-card-title">
            Current Card — {currentCycle}/{STAMPS_PER_FREE_HOUR} stamps
          </div>
          <div className="stamp-grid">
            {Array.from({ length: STAMPS_PER_FREE_HOUR }).map((_, i) => (
              <div key={i} className={`stamp-slot${i < currentCycle ? ' filled' : ''}`}>
                {i < currentCycle ? '🏅' : '○'}
              </div>
            ))}
          </div>
          <div className="stamp-progress-bar">
            <div className="stamp-progress-fill" style={{ width: `${(currentCycle / STAMPS_PER_FREE_HOUR) * 100}%` }} />
          </div>
          <div className="stamp-card-note">
            {currentCycle === 0 && completedCycles > 0
              ? '🎉 Card complete! Start a new card'
              : `${STAMPS_PER_FREE_HOUR - currentCycle} more session${STAMPS_PER_FREE_HOUR - currentCycle !== 1 ? 's' : ''} to free hour`}
          </div>
        </div>

        {freeHoursAvailable > 0 && (
          <div className="free-hour-banner">
            <div>🎁 You have <strong>{freeHoursAvailable} free hour{freeHoursAvailable !== 1 ? 's' : ''}</strong> to redeem!</div>
            <button className="btn btn-gold no-select" onClick={handleRedeem}>Redeem</button>
          </div>
        )}

        <div className="stamps-stats">
          <div className="stat-row">
            <span>Sessions Played</span><span>{stamps}</span>
          </div>
          <div className="stat-row">
            <span>Free Hours Earned</span><span>{player.freeHoursEarned}</span>
          </div>
          <div className="stat-row">
            <span>Completed Cards</span><span>{completedCycles}</span>
          </div>
          <div className="stat-row">
            <span>Discount Status</span>
            <span>{player.isFounder ? '15% Founder' : player.referralDiscount ? `${player.referralDiscount}% Referral` : 'None'}</span>
          </div>
        </div>

        <div className="stamps-info">
          <h3>How Stamps Work</h3>
          <ul>
            <li>✅ Complete a gaming session → earn 1 stamp</li>
            <li>🏅 10 stamps → 1 free hour of gaming</li>
            <li>♾️ Stamps never expire</li>
            <li>🏆 Founders get 15% discount on every session</li>
          </ul>
        </div>
      </div>
    </Layout>
  );
}
