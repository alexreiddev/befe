import React, { useEffect, useRef } from 'react';
import { useApp } from '../AppContext.jsx';
import { ORDER_STATUS } from '../constants.js';
import { formatINR } from '../storage.js';
import Layout from '../components/Layout.jsx';
import PullToRefresh from '../components/PullToRefresh.jsx';

const STATUS_COLORS = {
  [ORDER_STATUS.PENDING]: 'status-pending',
  [ORDER_STATUS.PREPARING]: 'status-preparing',
  [ORDER_STATUS.READY]: 'status-ready',
  [ORDER_STATUS.DELIVERED]: 'status-delivered',
};

const STATUS_ICONS = {
  [ORDER_STATUS.PENDING]: '⏳',
  [ORDER_STATUS.PREPARING]: '👨‍🍳',
  [ORDER_STATUS.READY]: '✅',
  [ORDER_STATUS.DELIVERED]: '🚀',
};

export default function MyOrdersPage() {
  const { state, refreshData } = useApp();
  const player = state.currentPlayer;
  const pollingRef = useRef(null);

  const myOrders = state.orders
    .filter((o) => o.playerId === player?.id)
    .sort((a, b) => b.createdAt - a.createdAt);

  // Background polling for live status
  useEffect(() => {
    pollingRef.current = setInterval(() => {
      refreshData();
    }, 5000);
    return () => clearInterval(pollingRef.current);
  }, [refreshData]);

  const handleRefresh = async () => {
    await new Promise((r) => setTimeout(r, 600));
    refreshData();
  };

  const activeOrders = myOrders.filter((o) => o.status !== ORDER_STATUS.DELIVERED);
  const pastOrders = myOrders.filter((o) => o.status === ORDER_STATUS.DELIVERED);

  return (
    <Layout title="My Orders" showBack showBottomBar>
      <PullToRefresh onRefresh={handleRefresh}>
        <div className="orders-page safe-bottom">
          {myOrders.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">📋</div>
              <div className="empty-text">No orders yet</div>
              <div className="empty-sub">Order from the menu to see live status here</div>
            </div>
          ) : (
            <>
              {activeOrders.length > 0 && (
                <div className="orders-section">
                  <h3 className="section-title">Active Orders <span className="live-badge">LIVE</span></h3>
                  {activeOrders.map((order) => (
                    <OrderCard key={order.id} order={order} />
                  ))}
                </div>
              )}
              {pastOrders.length > 0 && (
                <div className="orders-section">
                  <h3 className="section-title">Order History</h3>
                  {pastOrders.map((order) => (
                    <OrderCard key={order.id} order={order} />
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </PullToRefresh>
    </Layout>
  );
}

function OrderCard({ order }) {
  const timeAgo = (ts) => {
    const diff = Math.floor((Date.now() - ts) / 60000);
    if (diff < 1) return 'just now';
    if (diff < 60) return `${diff}m ago`;
    return `${Math.floor(diff / 60)}h ago`;
  };

  return (
    <div className="order-card">
      <div className="order-card-header">
        <div>
          <div className="order-id">#{order.id.slice(-6).toUpperCase()}</div>
          <div className="order-time">{timeAgo(order.createdAt)}</div>
        </div>
        <div className={`order-status ${STATUS_COLORS[order.status]}`}>
          {STATUS_ICONS[order.status]} {order.status}
        </div>
      </div>

      <div className="order-progress">
        {Object.values(ORDER_STATUS).map((s, i) => (
          <div
            key={s}
            className={`progress-step${
              Object.values(ORDER_STATUS).indexOf(order.status) >= i ? ' done' : ''
            }`}
          >
            <div className="progress-dot" />
            <div className="progress-label">{s}</div>
          </div>
        ))}
      </div>

      <div className="order-items">
        {order.items.map((item, i) => (
          <div key={i} className="order-item-row">
            <span>{item.qty}× {item.name}</span>
            <span>{formatINR(item.price * item.qty)}</span>
          </div>
        ))}
      </div>
      <div className="order-total">Total: {formatINR(order.total)}</div>
    </div>
  );
}
