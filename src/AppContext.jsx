import React, { createContext, useContext, useReducer, useEffect, useCallback } from 'react';
import { storage, genId, genReferralCode } from './storage.js';
import { INITIAL_MENU, PAGES, ORDER_STATUS, FOUNDERS_LIMIT, FOUNDERS_DISCOUNT, HOURLY_RATE, STAMPS_PER_FREE_HOUR, ADMIN_PIN } from './constants.js';

const AppContext = createContext(null);

const initialState = {
  currentPage: PAGES.WELCOME,
  pageStack: [],
  currentPlayer: null,
  isStaff: false,
  players: [],
  sessions: [],
  orders: [],
  menuItems: [],
  feedbacks: [],
  cart: [],
  toast: null,
  modal: null,
  refreshKey: 0,
  pendingPhone: null,
};

function reducer(state, action) {
  switch (action.type) {
    case 'INIT':
      return { ...state, ...action.payload };

    case 'NAVIGATE':
      return {
        ...state,
        currentPage: action.page,
        pageStack: action.replace
          ? state.pageStack
          : [...state.pageStack, state.currentPage],
      };

    case 'GO_BACK': {
      const stack = [...state.pageStack];
      const prev = stack.pop() || PAGES.HUB;
      return { ...state, currentPage: prev, pageStack: stack };
    }

    case 'RESET_STACK':
      return { ...state, currentPage: action.page, pageStack: [] };

    case 'SET_PENDING_PHONE':
      return { ...state, pendingPhone: action.phone };

    case 'SET_PLAYER':
      return { ...state, currentPlayer: action.player };

    case 'SET_PLAYERS':
      return { ...state, players: action.players };

    case 'SET_SESSIONS':
      return { ...state, sessions: action.sessions };

    case 'SET_ORDERS':
      return { ...state, orders: action.orders };

    case 'SET_MENU':
      return { ...state, menuItems: action.menuItems };

    case 'SET_FEEDBACKS':
      return { ...state, feedbacks: action.feedbacks };

    case 'SET_CART':
      return { ...state, cart: action.cart };

    case 'STAFF_LOGIN':
      return { ...state, isStaff: true };

    case 'STAFF_LOGOUT':
      return { ...state, isStaff: false };

    case 'SHOW_TOAST':
      return { ...state, toast: action.toast };

    case 'HIDE_TOAST':
      return { ...state, toast: null };

    case 'SHOW_MODAL':
      return { ...state, modal: action.modal };

    case 'HIDE_MODAL':
      return { ...state, modal: null };

    case 'REFRESH':
      return { ...state, refreshKey: state.refreshKey + 1 };

    default:
      return state;
  }
}

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState);

  // Initialize from localStorage
  useEffect(() => {
    const menu = storage.getMenu(INITIAL_MENU);
    const players = storage.getPlayers();
    const sessions = storage.getSessions();
    const orders = storage.getOrders();
    const feedbacks = storage.getFeedbacks();
    dispatch({ type: 'INIT', payload: { menuItems: menu, players, sessions, orders, feedbacks } });
  }, []);

  // Auto-dismiss toast
  useEffect(() => {
    if (state.toast) {
      const t = setTimeout(() => dispatch({ type: 'HIDE_TOAST' }), 3000);
      return () => clearTimeout(t);
    }
  }, [state.toast]);

  const showToast = useCallback((message, type = 'info') => {
    dispatch({ type: 'SHOW_TOAST', toast: { message, type } });
  }, []);

  const showModal = useCallback((modal) => {
    dispatch({ type: 'SHOW_MODAL', modal });
  }, []);

  const closeModal = useCallback(() => {
    dispatch({ type: 'HIDE_MODAL' });
  }, []);

  const navigate = useCallback((page, opts = {}) => {
    dispatch({ type: 'NAVIGATE', page, replace: opts.replace });
  }, []);

  const goBack = useCallback(() => {
    dispatch({ type: 'GO_BACK' });
  }, []);

  const resetNav = useCallback((page) => {
    dispatch({ type: 'RESET_STACK', page });
  }, []);

  const lookupPlayer = useCallback((phone) => {
    return state.players.find((p) => p.phone === phone) || null;
  }, [state.players]);

  const registerPlayer = useCallback((phone, name, referralCode) => {
    const existing = state.players.find((p) => p.phone === phone);
    if (existing) {
      dispatch({ type: 'SET_PLAYER', player: existing });
      return existing;
    }
    const isFounder = state.players.length < FOUNDERS_LIMIT;
    const newPlayer = {
      id: phone,
      phone,
      name,
      registeredAt: Date.now(),
      isFounder,
      stamps: 0,
      visitCount: 0,
      lifetimeSpend: 0,
      freeHoursEarned: 0,
      freeHoursUsed: 0,
      referralCode: genReferralCode(name, phone),
      referredBy: referralCode || null,
      referralCount: 0,
      referralDiscount: 0,
    };
    // Apply referral benefit
    if (referralCode) {
      const referrer = state.players.find((p) => p.referralCode === referralCode);
      if (referrer) {
        const updatedPlayers = state.players.map((p) =>
          p.id === referrer.id
            ? { ...p, referralCount: p.referralCount + 1, referralDiscount: Math.min((p.referralDiscount || 0) + 5, 20) }
            : p
        );
        const allPlayers = [...updatedPlayers, newPlayer];
        storage.savePlayers(allPlayers);
        dispatch({ type: 'SET_PLAYERS', players: allPlayers });
        dispatch({ type: 'SET_PLAYER', player: newPlayer });
        showToast(`Welcome ${name}! ${isFounder ? '🏆 You are a Founder!' : 'Registered!'}`);
        return newPlayer;
      }
    }
    const allPlayers = [...state.players, newPlayer];
    storage.savePlayers(allPlayers);
    dispatch({ type: 'SET_PLAYERS', players: allPlayers });
    dispatch({ type: 'SET_PLAYER', player: newPlayer });
    showToast(`Welcome ${name}!${isFounder ? ' 🏆 Founders Club member!' : ''}`);
    return newPlayer;
  }, [state.players, showToast]);

  const loginPlayer = useCallback((phone) => {
    const player = state.players.find((p) => p.phone === phone);
    if (!player) return null;
    // Update visit count
    const updated = { ...player, visitCount: player.visitCount + 1 };
    const allPlayers = state.players.map((p) => p.id === player.id ? updated : p);
    storage.savePlayers(allPlayers);
    dispatch({ type: 'SET_PLAYERS', players: allPlayers });
    dispatch({ type: 'SET_PLAYER', player: updated });
    showToast(`Welcome back, ${player.name}! 👋`);
    return updated;
  }, [state.players, showToast]);

  const startSession = useCallback((tableNumber) => {
    const player = state.currentPlayer;
    if (!player) return;
    const existing = state.sessions.find((s) => s.playerId === player.id && s.status === 'active');
    if (existing) {
      showToast('Session already active!', 'warning');
      return;
    }
    const session = {
      id: genId(),
      playerId: player.id,
      playerName: player.name,
      tableNumber: tableNumber || 'T1',
      startTime: Date.now(),
      endTime: null,
      durationSeconds: 0,
      cost: 0,
      discount: 0,
      status: 'active',
    };
    const allSessions = [...state.sessions, session];
    storage.saveSessions(allSessions);
    dispatch({ type: 'SET_SESSIONS', sessions: allSessions });
    showToast('Session started! Have fun! 🎮');
  }, [state.currentPlayer, state.sessions, showToast]);

  const endSession = useCallback((sessionId) => {
    const session = state.sessions.find((s) => s.id === sessionId);
    if (!session) return null;
    const player = state.players.find((p) => p.id === session.playerId);
    if (!player) return null;

    const durationSeconds = Math.floor((Date.now() - session.startTime) / 1000);
    const durationHours = durationSeconds / 3600;
    let cost = durationHours * HOURLY_RATE;

    // Apply discounts
    let discount = 0;
    if (player.isFounder) discount = Math.max(discount, FOUNDERS_DISCOUNT);
    if (player.referralDiscount) discount = Math.max(discount, player.referralDiscount / 100);
    const finalCost = cost * (1 - discount);

    // Add stamp
    const newStamps = player.stamps + 1;
    const freeHoursEarned = Math.floor(newStamps / STAMPS_PER_FREE_HOUR);
    const updatedPlayer = {
      ...player,
      stamps: newStamps,
      freeHoursEarned: player.freeHoursEarned + (freeHoursEarned > Math.floor(player.stamps / STAMPS_PER_FREE_HOUR) ? 1 : 0),
      lifetimeSpend: player.lifetimeSpend + finalCost,
    };

    const updatedSession = { ...session, endTime: Date.now(), durationSeconds, cost: finalCost, discount, status: 'ended' };
    const allSessions = state.sessions.map((s) => s.id === sessionId ? updatedSession : s);
    const allPlayers = state.players.map((p) => p.id === player.id ? updatedPlayer : p);

    storage.saveSessions(allSessions);
    storage.savePlayers(allPlayers);
    dispatch({ type: 'SET_SESSIONS', sessions: allSessions });
    dispatch({ type: 'SET_PLAYERS', players: allPlayers });
    if (state.currentPlayer?.id === player.id) {
      dispatch({ type: 'SET_PLAYER', player: updatedPlayer });
    }

    if (newStamps % STAMPS_PER_FREE_HOUR === 0) {
      showToast('🎉 10 stamps! You earned a FREE HOUR!', 'success');
    } else {
      showToast('Session ended! +1 stamp earned 🏅');
    }
    return { session: updatedSession, player: updatedPlayer };
  }, [state.sessions, state.players, state.currentPlayer, showToast]);

  const placeOrder = useCallback((cart) => {
    const player = state.currentPlayer;
    if (!player || cart.length === 0) return;
    const activeSession = state.sessions.find((s) => s.playerId === player.id && s.status === 'active');
    const total = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
    const order = {
      id: genId(),
      playerId: player.id,
      playerName: player.name,
      sessionId: activeSession?.id || null,
      items: cart.map((i) => ({ ...i })),
      total,
      status: ORDER_STATUS.PENDING,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    const allOrders = [...state.orders, order];
    storage.saveOrders(allOrders);
    dispatch({ type: 'SET_ORDERS', orders: allOrders });
    dispatch({ type: 'SET_CART', cart: [] });
    showToast('Order placed! 🍽️ Preparing soon...', 'success');
    return order;
  }, [state.currentPlayer, state.sessions, state.orders, showToast]);

  const updateOrderStatus = useCallback((orderId, status) => {
    const allOrders = state.orders.map((o) =>
      o.id === orderId ? { ...o, status, updatedAt: Date.now() } : o
    );
    storage.saveOrders(allOrders);
    dispatch({ type: 'SET_ORDERS', orders: allOrders });
  }, [state.orders]);

  const addToCart = useCallback((item) => {
    const cart = state.cart;
    const existing = cart.find((c) => c.id === item.id);
    let newCart;
    if (existing) {
      newCart = cart.map((c) => c.id === item.id ? { ...c, qty: c.qty + 1 } : c);
    } else {
      newCart = [...cart, { ...item, qty: 1 }];
    }
    dispatch({ type: 'SET_CART', cart: newCart });
  }, [state.cart]);

  const removeFromCart = useCallback((itemId) => {
    const cart = state.cart;
    const existing = cart.find((c) => c.id === itemId);
    if (!existing) return;
    let newCart;
    if (existing.qty > 1) {
      newCart = cart.map((c) => c.id === itemId ? { ...c, qty: c.qty - 1 } : c);
    } else {
      newCart = cart.filter((c) => c.id !== itemId);
    }
    dispatch({ type: 'SET_CART', cart: newCart });
  }, [state.cart]);

  const clearCart = useCallback(() => {
    dispatch({ type: 'SET_CART', cart: [] });
  }, []);

  const staffLogin = useCallback((pin) => {
    if (pin === ADMIN_PIN) {
      dispatch({ type: 'STAFF_LOGIN' });
      return true;
    }
    return false;
  }, []);

  const staffLogout = useCallback(() => {
    dispatch({ type: 'STAFF_LOGOUT' });
  }, []);

  const deleteAccount = useCallback(() => {
    const player = state.currentPlayer;
    if (!player) return;
    const allPlayers = state.players.filter((p) => p.id !== player.id);
    storage.savePlayers(allPlayers);
    dispatch({ type: 'SET_PLAYERS', players: allPlayers });
    dispatch({ type: 'SET_PLAYER', player: null });
    dispatch({ type: 'RESET_STACK', page: PAGES.WELCOME });
    showToast('Account deleted.', 'info');
  }, [state.currentPlayer, state.players, showToast]);

  const submitFeedback = useCallback((rating, text) => {
    const player = state.currentPlayer;
    const fb = {
      id: genId(),
      playerId: player?.id || 'anonymous',
      playerName: player?.name || 'Anonymous',
      rating,
      text,
      createdAt: Date.now(),
    };
    const all = [...state.feedbacks, fb];
    storage.saveFeedbacks(all);
    dispatch({ type: 'SET_FEEDBACKS', feedbacks: all });
    showToast('Thanks for your feedback! ⭐', 'success');
  }, [state.currentPlayer, state.feedbacks, showToast]);

  const updateMenuItem = useCallback((id, updates) => {
    const items = state.menuItems.map((m) => m.id === id ? { ...m, ...updates } : m);
    storage.saveMenu(items);
    dispatch({ type: 'SET_MENU', menuItems: items });
  }, [state.menuItems]);

  const addMenuItem = useCallback((item) => {
    const items = [...state.menuItems, { ...item, id: genId() }];
    storage.saveMenu(items);
    dispatch({ type: 'SET_MENU', menuItems: items });
  }, [state.menuItems]);

  const deleteMenuItem = useCallback((id) => {
    const items = state.menuItems.filter((m) => m.id !== id);
    storage.saveMenu(items);
    dispatch({ type: 'SET_MENU', menuItems: items });
  }, [state.menuItems]);

  const refreshData = useCallback(() => {
    const players = storage.getPlayers();
    const sessions = storage.getSessions();
    const orders = storage.getOrders();
    const feedbacks = storage.getFeedbacks();
    dispatch({ type: 'SET_PLAYERS', players });
    dispatch({ type: 'SET_SESSIONS', sessions });
    dispatch({ type: 'SET_ORDERS', orders });
    dispatch({ type: 'SET_FEEDBACKS', feedbacks });
    dispatch({ type: 'REFRESH' });
    // Refresh currentPlayer from latest data
    if (state.currentPlayer) {
      const updated = players.find((p) => p.id === state.currentPlayer.id);
      if (updated) dispatch({ type: 'SET_PLAYER', player: updated });
    }
  }, [state.currentPlayer]);

  const ctx = {
    state,
    dispatch,
    navigate,
    goBack,
    resetNav,
    lookupPlayer,
    registerPlayer,
    loginPlayer,
    startSession,
    endSession,
    placeOrder,
    updateOrderStatus,
    addToCart,
    removeFromCart,
    clearCart,
    staffLogin,
    staffLogout,
    deleteAccount,
    submitFeedback,
    updateMenuItem,
    addMenuItem,
    deleteMenuItem,
    refreshData,
    showToast,
    showModal,
    closeModal,
  };

  return <AppContext.Provider value={ctx}>{children}</AppContext.Provider>;
}

export const useApp = () => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
};
