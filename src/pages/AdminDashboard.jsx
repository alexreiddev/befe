import React, { useState, useEffect } from 'react';
import { useApp } from '../AppContext.jsx';
import { PAGES, ORDER_STATUS, HOURLY_RATE, FOUNDERS_LIMIT } from '../constants.js';
import { formatINR, formatDuration } from '../storage.js';
import Layout from '../components/Layout.jsx';
import PullToRefresh from '../components/PullToRefresh.jsx';

const TABS = ['Overview', 'Sessions', 'Orders', 'Players', 'Menu', 'Feedback'];

export default function AdminDashboard() {
  const { state, staffLogout, updateOrderStatus, endSession, updateMenuItem, addMenuItem, deleteMenuItem, refreshData, resetNav, showToast, showModal } = useApp();
  const [activeTab, setActiveTab] = useState('Overview');
  const [sessionTimers, setSessionTimers] = useState({});
  const [newItem, setNewItem] = useState({ name: '', price: '', category: 'Snacks', description: '', emoji: '🍽️', available: true });
  const [showAddItem, setShowAddItem] = useState(false);

  // Live timers for active sessions
  useEffect(() => {
    const iv = setInterval(() => {
      const timers = {};
      state.sessions.filter((s) => s.status === 'active').forEach((s) => {
        timers[s.id] = Math.floor((Date.now() - s.startTime) / 1000);
      });
      setSessionTimers(timers);
    }, 1000);
    return () => clearInterval(iv);
  }, [state.sessions]);

  const handleRefresh = async () => {
    await new Promise((r) => setTimeout(r, 500));
    refreshData();
  };

  const handleLogout = () => {
    staffLogout();
    resetNav(PAGES.WELCOME);
    showToast('Logged out');
  };

  const handleStopSession = (session) => {
    const player = state.players.find((p) => p.id === session.playerId);
    const elapsed = sessionTimers[session.id] || 0;
    const cost = (elapsed / 3600) * HOURLY_RATE;
    const discount = player?.isFounder ? 0.15 : 0;
    const finalCost = cost * (1 - discount);
    showModal({
      icon: '⏹️',
      title: `Stop ${player?.name}'s Session?`,
      message: `Table ${session.tableNumber} · ${formatDuration(elapsed)}\nBill: ${formatINR(finalCost)}`,
      actions: [
        { label: 'Cancel', variant: 'btn-ghost' },
        { label: 'Stop Session', variant: 'btn-danger', onPress: () => endSession(session.id) },
      ],
    });
  };

  const handleAddItem = () => {
    if (!newItem.name || !newItem.price) { showToast('Name and price required', 'warning'); return; }
    addMenuItem({ ...newItem, price: parseFloat(newItem.price) });
    setNewItem({ name: '', price: '', category: 'Snacks', description: '', emoji: '🍽️', available: true });
    setShowAddItem(false);
    showToast('Menu item added ✓', 'success');
  };

  // Stats
  const activeSessions = state.sessions.filter((s) => s.status === 'active');
  const pendingOrders = state.orders.filter((o) => o.status === ORDER_STATUS.PENDING || o.status === ORDER_STATUS.PREPARING);
  const todayRevenue = state.sessions
    .filter((s) => s.status === 'ended' && s.endTime > Date.now() - 86400000)
    .reduce((sum, s) => sum + s.cost, 0);
  const totalRevenue = state.sessions.filter((s) => s.status === 'ended').reduce((sum, s) => sum + s.cost, 0);
  const foundersCount = state.players.filter((p) => p.isFounder).length;

  return (
    <div className="admin-dashboard">
      <div className="admin-header safe-top">
        <div className="admin-title">
          <span>⚙️ Admin Panel</span>
          {pendingOrders.length > 0 && (
            <span className="admin-alert">{pendingOrders.length} pending</span>
          )}
        </div>
        <button className="btn btn-ghost btn-sm no-select" onClick={handleLogout}>Logout</button>
      </div>

      <div className="admin-tabs">
        {TABS.map((t) => (
          <button
            key={t}
            className={`admin-tab no-select${activeTab === t ? ' active' : ''}`}
            onClick={() => setActiveTab(t)}
          >
            {t}
            {t === 'Orders' && pendingOrders.length > 0 && (
              <span className="tab-badge">{pendingOrders.length}</span>
            )}
          </button>
        ))}
      </div>

      <PullToRefresh onRefresh={handleRefresh}>
        <div className="admin-content safe-bottom">
          {activeTab === 'Overview' && (
            <OverviewTab
              state={state}
              activeSessions={activeSessions}
              todayRevenue={todayRevenue}
              totalRevenue={totalRevenue}
              foundersCount={foundersCount}
              pendingOrders={pendingOrders}
            />
          )}
          {activeTab === 'Sessions' && (
            <SessionsTab
              sessions={state.sessions}
              players={state.players}
              activeSessions={activeSessions}
              sessionTimers={sessionTimers}
              onStop={handleStopSession}
            />
          )}
          {activeTab === 'Orders' && (
            <OrdersTab orders={state.orders} players={state.players} onUpdateStatus={updateOrderStatus} />
          )}
          {activeTab === 'Players' && (
            <PlayersTab players={state.players} sessions={state.sessions} />
          )}
          {activeTab === 'Menu' && (
            <MenuTab
              menuItems={state.menuItems}
              onUpdate={updateMenuItem}
              onDelete={deleteMenuItem}
              onAdd={handleAddItem}
              newItem={newItem}
              setNewItem={setNewItem}
              showAddItem={showAddItem}
              setShowAddItem={setShowAddItem}
            />
          )}
          {activeTab === 'Feedback' && (
            <FeedbackTab feedbacks={state.feedbacks} />
          )}
        </div>
      </PullToRefresh>
    </div>
  );
}

function OverviewTab({ state, activeSessions, todayRevenue, totalRevenue, foundersCount, pendingOrders }) {
  return (
    <div className="overview-tab">
      <div className="stats-grid">
        <StatCard icon="👥" label="Total Players" value={state.players.length} />
        <StatCard icon="🏆" label="Founders" value={`${foundersCount}/${50}`} />
        <StatCard icon="⏱️" label="Active Now" value={activeSessions.length} highlight />
        <StatCard icon="📋" label="Pending Orders" value={pendingOrders.length} highlight={pendingOrders.length > 0} />
        <StatCard icon="💰" label="Today Revenue" value={formatINR(todayRevenue)} />
        <StatCard icon="📈" label="All-Time Revenue" value={formatINR(totalRevenue)} />
        <StatCard icon="🎯" label="Total Sessions" value={state.sessions.length} />
        <StatCard icon="🍽️" label="Total Orders" value={state.orders.length} />
      </div>

      {activeSessions.length > 0 && (
        <div className="section">
          <h3 className="section-title">🔴 Live Tables</h3>
          {activeSessions.map((s) => {
            const player = state.players.find((p) => p.id === s.playerId);
            const elapsed = Math.floor((Date.now() - s.startTime) / 1000);
            return (
              <div key={s.id} className="live-session-row">
                <div className="live-dot" />
                <div className="ls-info">
                  <strong>{s.tableNumber}</strong> · {player?.name || 'Unknown'}
                </div>
                <div className="ls-time">{formatDuration(elapsed)}</div>
                <div className="ls-cost">{formatINR((elapsed / 3600) * HOURLY_RATE * (player?.isFounder ? 0.85 : 1))}</div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function StatCard({ icon, label, value, highlight }) {
  return (
    <div className={`stat-card${highlight ? ' highlight' : ''}`}>
      <div className="sc-icon">{icon}</div>
      <div className="sc-value">{value}</div>
      <div className="sc-label">{label}</div>
    </div>
  );
}

function SessionsTab({ sessions, players, activeSessions, sessionTimers, onStop }) {
  const sorted = [...sessions].sort((a, b) => (b.startTime || 0) - (a.startTime || 0));
  return (
    <div className="sessions-tab">
      <h3 className="section-title">Active Sessions ({activeSessions.length})</h3>
      {activeSessions.map((s) => {
        const player = players.find((p) => p.id === s.playerId);
        const elapsed = sessionTimers[s.id] || 0;
        return (
          <div key={s.id} className="admin-session-card active">
            <div>
              <div className="asc-header">
                <span className="live-dot" /> {s.tableNumber} · {player?.name}
                {player?.isFounder && <span className="badge-founder-sm">🏆</span>}
              </div>
              <div className="asc-meta">{formatDuration(elapsed)} · {formatINR((elapsed / 3600) * HOURLY_RATE * (player?.isFounder ? 0.85 : 1))}</div>
            </div>
            <button className="btn btn-danger btn-sm no-select" onClick={() => onStop(s)}>Stop</button>
          </div>
        );
      })}

      <h3 className="section-title" style={{ marginTop: 20 }}>All Sessions</h3>
      {sorted.map((s) => {
        const player = players.find((p) => p.id === s.playerId);
        return (
          <div key={s.id} className={`admin-session-card${s.status === 'active' ? ' active' : ''}`}>
            <div>
              <div className="asc-header">{s.tableNumber} · {player?.name}</div>
              <div className="asc-meta">
                {formatDuration(s.durationSeconds || 0)} · {s.status === 'ended' ? formatINR(s.cost) : 'Active'}
              </div>
            </div>
            <span className={`status-chip ${s.status === 'active' ? 'status-preparing' : 'status-delivered'}`}>
              {s.status}
            </span>
          </div>
        );
      })}
    </div>
  );
}

function OrdersTab({ orders, players, onUpdateStatus }) {
  const [filter, setFilter] = useState('Active');
  const filtered = orders.filter((o) =>
    filter === 'Active'
      ? o.status !== ORDER_STATUS.DELIVERED
      : filter === 'All' ? true : o.status === filter
  );
  const sorted = [...filtered].sort((a, b) => b.createdAt - a.createdAt);

  return (
    <div className="orders-tab">
      <div className="filter-row">
        {['Active', 'All', ...Object.values(ORDER_STATUS)].map((f) => (
          <button
            key={f}
            className={`filter-chip no-select${filter === f ? ' active' : ''}`}
            onClick={() => setFilter(f)}
          >
            {f}
          </button>
        ))}
      </div>
      {sorted.map((order) => {
        const player = players.find((p) => p.id === order.playerId);
        return (
          <div key={order.id} className="admin-order-card">
            <div className="aoc-header">
              <span>#{order.id.slice(-6).toUpperCase()} · {player?.name || 'Unknown'}</span>
              <span className={`order-status ${
                order.status === ORDER_STATUS.PENDING ? 'status-pending' :
                order.status === ORDER_STATUS.PREPARING ? 'status-preparing' :
                order.status === ORDER_STATUS.READY ? 'status-ready' : 'status-delivered'
              }`}>{order.status}</span>
            </div>
            <div className="aoc-items">
              {order.items.map((item, i) => (
                <span key={i}>{item.qty}× {item.name}</span>
              ))}
            </div>
            <div className="aoc-footer">
              <span>{formatINR(order.total)}</span>
              <div className="aoc-actions">
                {Object.values(ORDER_STATUS).map((s) => (
                  <button
                    key={s}
                    className={`status-btn no-select${order.status === s ? ' current' : ''}`}
                    onClick={() => onUpdateStatus(order.id, s)}
                    disabled={order.status === s}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          </div>
        );
      })}
      {sorted.length === 0 && <div className="empty-sub">No orders in this category</div>}
    </div>
  );
}

function PlayersTab({ players, sessions }) {
  const [search, setSearch] = useState('');
  const filtered = players.filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase()) || p.phone.includes(search)
  );
  const sorted = [...filtered].sort((a, b) => b.registeredAt - a.registeredAt);

  return (
    <div className="players-tab">
      <input
        className="input-field"
        placeholder="Search by name or phone..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />
      <div className="players-count">{players.length} total · {players.filter((p) => p.isFounder).length} founders</div>
      {sorted.map((p) => {
        const pSessions = sessions.filter((s) => s.playerId === p.id && s.status === 'ended');
        return (
          <div key={p.id} className="player-card">
            <div className="pc-avatar">{p.name.charAt(0)}</div>
            <div className="pc-info">
              <div className="pc-name">{p.name} {p.isFounder && '🏆'}</div>
              <div className="pc-phone">{p.phone}</div>
              <div className="pc-meta">
                {p.stamps} stamps · {pSessions.length} sessions · {formatINR(p.lifetimeSpend)}
              </div>
              {p.referralCount > 0 && <div className="pc-referral">👥 {p.referralCount} referrals</div>}
            </div>
            <div className="pc-since">{new Date(p.registeredAt).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' })}</div>
          </div>
        );
      })}
    </div>
  );
}

function MenuTab({ menuItems, onUpdate, onDelete, onAdd, newItem, setNewItem, showAddItem, setShowAddItem }) {
  const categories = ['Beverages', 'Snacks', 'Combos'];

  return (
    <div className="menu-tab">
      <div className="menu-tab-header">
        <h3 className="section-title">Menu Items</h3>
        <button className="btn btn-primary btn-sm no-select" onClick={() => setShowAddItem(!showAddItem)}>
          {showAddItem ? 'Cancel' : '+ Add Item'}
        </button>
      </div>

      {showAddItem && (
        <div className="add-item-form">
          <h4>New Menu Item</h4>
          <input className="input-field" placeholder="Item name" value={newItem.name} onChange={(e) => setNewItem((p) => ({ ...p, name: e.target.value }))} />
          <input className="input-field" placeholder="Price (₹)" type="number" value={newItem.price} onChange={(e) => setNewItem((p) => ({ ...p, price: e.target.value }))} />
          <select className="input-field" value={newItem.category} onChange={(e) => setNewItem((p) => ({ ...p, category: e.target.value }))}>
            {categories.map((c) => <option key={c}>{c}</option>)}
          </select>
          <input className="input-field" placeholder="Description" value={newItem.description} onChange={(e) => setNewItem((p) => ({ ...p, description: e.target.value }))} />
          <input className="input-field" placeholder="Emoji" value={newItem.emoji} onChange={(e) => setNewItem((p) => ({ ...p, emoji: e.target.value }))} />
          <button className="btn btn-primary btn-full no-select" onClick={onAdd}>Add to Menu</button>
        </div>
      )}

      {menuItems.map((item) => (
        <div key={item.id} className="menu-admin-item">
          <div className="mai-left">
            <span className="mai-emoji">{item.emoji}</span>
            <div>
              <div className="mai-name">{item.name}</div>
              <div className="mai-meta">{item.category} · {formatINR(item.price)}</div>
            </div>
          </div>
          <div className="mai-actions">
            <button
              className={`availability-toggle no-select${item.available ? ' on' : ' off'}`}
              onClick={() => onUpdate(item.id, { available: !item.available })}
            >
              {item.available ? 'ON' : 'OFF'}
            </button>
            <button className="btn btn-danger btn-sm no-select" onClick={() => onDelete(item.id)}>✕</button>
          </div>
        </div>
      ))}
    </div>
  );
}

function FeedbackTab({ feedbacks }) {
  const sorted = [...feedbacks].sort((a, b) => b.createdAt - a.createdAt);
  const avg = feedbacks.length ? (feedbacks.reduce((s, f) => s + f.rating, 0) / feedbacks.length).toFixed(1) : '—';

  return (
    <div className="feedback-tab">
      <div className="feedback-summary">
        <div className="fb-avg">⭐ {avg}</div>
        <div className="fb-count">{feedbacks.length} reviews</div>
      </div>
      {sorted.map((fb) => (
        <div key={fb.id} className="feedback-row">
          <div className="fb-header">
            <span className="fb-name">{fb.playerName}</span>
            <span className="fb-stars">{'★'.repeat(fb.rating)}{'☆'.repeat(5 - fb.rating)}</span>
          </div>
          {fb.text && <div className="fb-text">"{fb.text}"</div>}
          <div className="fb-date">{new Date(fb.createdAt).toLocaleDateString('en-IN')}</div>
        </div>
      ))}
      {feedbacks.length === 0 && <div className="empty-sub">No feedback yet</div>}
    </div>
  );
}
