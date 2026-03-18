import React from 'react';
import { useApp } from '../AppContext.jsx';
import { PAGES } from '../constants.js';

const TABS = [
  { page: PAGES.HUB, label: 'Home', icon: '🏠' },
  { page: PAGES.MY_ORDERS, label: 'Orders', icon: '📋' },
  { page: PAGES.MY_STAMPS, label: 'Stamps', icon: '🏅' },
  { page: PAGES.COMMUNITY, label: 'Community', icon: '👥' },
  { page: PAGES.PROFILE, label: 'Profile', icon: '👤' },
];

export default function BottomTabBar() {
  const { state, resetNav } = useApp();

  return (
    <nav className="bottom-tab-bar safe-bottom">
      {TABS.map((tab) => (
        <button
          key={tab.page}
          className={`tab-btn no-select${state.currentPage === tab.page ? ' active' : ''}`}
          onClick={() => resetNav(tab.page)}
          aria-label={tab.label}
        >
          <span className="tab-icon">{tab.icon}</span>
          <span className="tab-label">{tab.label}</span>
        </button>
      ))}
    </nav>
  );
}
