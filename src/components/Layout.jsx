import React from 'react';
import { useApp } from '../AppContext.jsx';
import BottomTabBar from './BottomTabBar.jsx';
import Toast from './Toast.jsx';
import Modal from './Modal.jsx';

export default function Layout({ children, title, showBack, showBottomBar = true, noPad }) {
  const { state, goBack } = useApp();

  return (
    <div className="layout">
      {title && (
        <div className="top-bar safe-top">
          {showBack && (
            <button className="back-btn icon-btn no-select" onClick={goBack} aria-label="Go back">
              ‹
            </button>
          )}
          <h1 className="top-bar-title">{title}</h1>
          <div className="top-bar-right" />
        </div>
      )}
      <div className={`layout-content${noPad ? ' no-pad' : ''}${showBottomBar ? ' with-tab-bar' : ''}`}>
        {children}
      </div>
      {showBottomBar && state.currentPlayer && !state.isStaff && <BottomTabBar />}
      <Toast />
      <Modal />
    </div>
  );
}
