import React, { useState } from 'react';
import { useApp } from '../AppContext.jsx';
import { GAME_RECOMMENDATIONS, WHATSAPP_GROUP_LINK, WHATSAPP_NUMBER } from '../constants.js';
import Layout from '../components/Layout.jsx';

const GENRES = ['All', 'FPS', 'Battle Royale', 'Sports', 'Open World', 'Sandbox', 'Fighting', 'Party'];

export default function CommunityPage() {
  const { state } = useApp();
  const [activeGenre, setActiveGenre] = useState('All');
  const player = state.currentPlayer;

  const games = GAME_RECOMMENDATIONS.filter(
    (g) => activeGenre === 'All' || g.genre === activeGenre
  );

  const topPlayers = [...state.players]
    .sort((a, b) => b.lifetimeSpend - a.lifetimeSpend)
    .slice(0, 5);

  return (
    <Layout title="Community" showBack showBottomBar>
      <div className="community-page safe-bottom">
        {/* WhatsApp Section */}
        <div className="whatsapp-card">
          <div className="wa-icon">💬</div>
          <div className="wa-content">
            <div className="wa-title">Join Our WhatsApp Group</div>
            <div className="wa-sub">Get announcements, challenges & deals</div>
          </div>
          <a
            href={WHATSAPP_GROUP_LINK}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-success no-select"
          >
            Join
          </a>
        </div>

        <div className="whatsapp-support-card">
          <span>📞 Need help? Chat with us</span>
          <a
            href={`https://wa.me/${WHATSAPP_NUMBER}?text=Hi+GameZone+I+need+help`}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-ghost btn-sm no-select"
          >
            WhatsApp
          </a>
        </div>

        {/* Leaderboard */}
        <div className="section">
          <h3 className="section-title">🏆 Top Players</h3>
          <div className="leaderboard">
            {topPlayers.map((p, i) => (
              <div key={p.id} className={`leaderboard-row${p.id === player?.id ? ' me' : ''}`}>
                <div className="lb-rank">{['🥇','🥈','🥉','4','5'][i]}</div>
                <div className="lb-name">{p.name}{p.isFounder ? ' 🏆' : ''}</div>
                <div className="lb-spend">₹{Math.round(p.lifetimeSpend)}</div>
              </div>
            ))}
            {topPlayers.length === 0 && (
              <div className="empty-sub">No players yet. Be the first!</div>
            )}
          </div>
        </div>

        {/* Game Recommendations */}
        <div className="section">
          <h3 className="section-title">🎮 Game Recommendations</h3>
          <div className="genre-bar">
            {GENRES.map((g) => (
              <button
                key={g}
                className={`genre-chip no-select${activeGenre === g ? ' active' : ''}`}
                onClick={() => setActiveGenre(g)}
              >
                {g}
              </button>
            ))}
          </div>
          <div className="game-list">
            {games.map((game) => (
              <div key={game.id} className="game-card">
                <div className="game-emoji">{game.emoji}</div>
                <div className="game-info">
                  <div className="game-name">{game.name}</div>
                  <div className="game-meta">{game.genre} · {game.players} players</div>
                  <div className="game-tip">💡 {game.tip}</div>
                </div>
                <div className="game-rating">⭐ {game.rating}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Referral Section */}
        {player && (
          <div className="section">
            <h3 className="section-title">🎁 Refer & Earn</h3>
            <div className="referral-card">
              <div className="referral-code">{player.referralCode}</div>
              <div className="referral-info">
                Share your code! You get +5% discount per friend (max 20%)<br />
                <strong>{player.referralCount || 0} friends referred · {player.referralDiscount || 0}% earned</strong>
              </div>
              <button
                className="btn btn-primary no-select"
                onClick={() => {
                  const text = `Hey! Join me at GameZone Cafe — use my referral code ${player.referralCode} to get a bonus when you register! 🎮`;
                  if (navigator.share) {
                    navigator.share({ title: 'GameZone Referral', text });
                  } else {
                    navigator.clipboard?.writeText(text);
                    alert('Referral message copied to clipboard!');
                  }
                }}
              >
                📤 Share Code
              </button>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}
