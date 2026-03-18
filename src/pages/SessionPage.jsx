import React, { useState, useEffect, useCallback } from 'react';
import { useApp } from '../AppContext.jsx';
import { PAGES, HOURLY_RATE, FOUNDERS_DISCOUNT, WHATSAPP_GROUP_LINK } from '../constants.js';
import { formatDuration, formatINR, generateUPILink } from '../storage.js';
import Layout from '../components/Layout.jsx';

export default function SessionPage() {
  const { state, startSession, endSession, navigate, showModal, showToast, isStaff } = useApp();
  const player = state.currentPlayer;
  const activeSession = state.sessions.find((s) => s.playerId === player?.id && s.status === 'active');
  const [elapsed, setElapsed] = useState(0);
  const [tableNum, setTableNum] = useState('T1');
  const [starting, setStarting] = useState(false);

  useEffect(() => {
    if (!activeSession) { setElapsed(0); return; }
    const tick = () => setElapsed(Math.floor((Date.now() - activeSession.startTime) / 1000));
    tick();
    const iv = setInterval(tick, 1000);
    return () => clearInterval(iv);
  }, [activeSession]);

  const discount = player?.isFounder ? FOUNDERS_DISCOUNT : 0;
  const rawCost = (elapsed / 3600) * HOURLY_RATE;
  const finalCost = rawCost * (1 - discount);

  const handleStart = () => {
    setStarting(true);
    setTimeout(() => { startSession(tableNum); setStarting(false); }, 300);
  };

  const handleStop = useCallback(() => {
    if (!activeSession) return;
    showModal({
      icon: '⏹️',
      title: 'End Session?',
      message: `Duration: ${formatDuration(elapsed)}\nBill: ${formatINR(finalCost)}${discount ? ` (${(discount * 100).toFixed(0)}% discount applied)` : ''}`,
      actions: [
        {
          label: 'Cancel',
          variant: 'btn-ghost',
          close: true,
        },
        {
          label: '💳 Pay via UPI',
          variant: 'btn-primary',
          close: false,
          onPress: () => {
            const result = endSession(activeSession.id);
            const upi = generateUPILink(finalCost, `GameZone Session - ${player?.name}`);
            showModal({
              icon: '💳',
              title: 'Pay Your Bill',
              message: `Amount: ${formatINR(finalCost)}`,
              content: (
                <div className="upi-section">
                  <a href={upi} className="btn btn-primary btn-full no-select" style={{ display: 'block', textAlign: 'center', marginBottom: 12 }}>
                    Open UPI App
                  </a>
                  <div className="upi-code">{upi.replace('upi://pay?', '').split('&').slice(0,3).join('\n')}</div>
                </div>
              ),
              actions: [
                {
                  label: '✅ Done — Join WhatsApp',
                  variant: 'btn-success',
                  onPress: () => window.open(WHATSAPP_GROUP_LINK, '_blank'),
                },
                { label: 'Close', variant: 'btn-ghost' },
              ],
            });
          },
        },
        {
          label: '🏁 End (Cash)',
          variant: 'btn-secondary',
          onPress: () => {
            endSession(activeSession.id);
            showModal({
              icon: '✅',
              title: 'Session Ended!',
              message: `Bill: ${formatINR(finalCost)}\nPlease pay at the counter.`,
              actions: [
                {
                  label: '💬 Join WhatsApp Group',
                  variant: 'btn-success',
                  onPress: () => window.open(WHATSAPP_GROUP_LINK, '_blank'),
                },
                { label: 'Close', variant: 'btn-ghost' },
              ],
            });
          },
        },
      ],
    });
  }, [activeSession, elapsed, finalCost, discount, endSession, showModal, player]);

  const pastSessions = state.sessions
    .filter((s) => s.playerId === player?.id && s.status === 'ended')
    .slice(-3)
    .reverse();

  return (
    <Layout title="Session" showBack showBottomBar>
      <div className="session-page safe-bottom">
        {activeSession ? (
          <div className="session-active">
            <div className="timer-ring">
              <div className="timer-display">
                <div className="timer-time">{formatDuration(elapsed)}</div>
                <div className="timer-label">Session Active</div>
              </div>
            </div>
            <div className="session-cost-card">
              <div className="cost-row">
                <span>Rate</span><span>₹{HOURLY_RATE}/hr</span>
              </div>
              {discount > 0 && (
                <div className="cost-row discount">
                  <span>🏆 Founders Discount</span><span>-{(discount * 100).toFixed(0)}%</span>
                </div>
              )}
              <div className="cost-row total">
                <span>Current Bill</span><span>{formatINR(finalCost)}</span>
              </div>
            </div>
            <div className="session-note">
              <span>⚠️ Stop session requires staff approval in production.</span>
            </div>
            <button className="btn btn-danger btn-xl no-select" onClick={handleStop}>
              ⏹️ Stop Session
            </button>
            <button className="btn btn-secondary no-select" onClick={() => navigate(PAGES.ORDER_FOOD)}>
              🍽️ Order Food
            </button>
          </div>
        ) : (
          <div className="session-start">
            <div className="session-idle-icon">🎮</div>
            <h2 className="session-idle-title">Ready to Play?</h2>
            <p className="session-idle-sub">Start your session and the clock begins</p>
            <div className="table-selector">
              <label>Table Number</label>
              <div className="table-chips">
                {['T1','T2','T3','T4','T5','T6','VIP1','VIP2'].map((t) => (
                  <button
                    key={t}
                    className={`table-chip no-select${tableNum === t ? ' active' : ''}`}
                    onClick={() => setTableNum(t)}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>
            {player?.isFounder && (
              <div className="discount-notice">🏆 Your 15% Founders discount will be applied automatically</div>
            )}
            <button className="btn btn-primary btn-xl no-select" onClick={handleStart} disabled={starting}>
              {starting ? '⟳ Starting...' : '▶ Start Session'}
            </button>
          </div>
        )}

        {pastSessions.length > 0 && (
          <div className="past-sessions">
            <h3 className="section-title">Recent Sessions</h3>
            {pastSessions.map((s) => (
              <div key={s.id} className="past-session-card">
                <div>
                  <div className="past-session-table">{s.tableNumber}</div>
                  <div className="past-session-time">{formatDuration(s.durationSeconds)}</div>
                </div>
                <div className="past-session-cost">{formatINR(s.cost)}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}
