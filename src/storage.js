const KEYS = {
  PLAYERS: 'gz_players',
  SESSIONS: 'gz_sessions',
  ORDERS: 'gz_orders',
  MENU: 'gz_menu',
  FEEDBACKS: 'gz_feedbacks',
};

const load = (key, fallback = []) => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
};

const save = (key, data) => {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (e) {
    console.error('Storage error:', e);
  }
};

export const storage = {
  getPlayers: () => load(KEYS.PLAYERS),
  savePlayers: (data) => save(KEYS.PLAYERS, data),

  getSessions: () => load(KEYS.SESSIONS),
  saveSessions: (data) => save(KEYS.SESSIONS, data),

  getOrders: () => load(KEYS.ORDERS),
  saveOrders: (data) => save(KEYS.ORDERS, data),

  getMenu: (fallback) => load(KEYS.MENU, fallback),
  saveMenu: (data) => save(KEYS.MENU, data),

  getFeedbacks: () => load(KEYS.FEEDBACKS),
  saveFeedbacks: (data) => save(KEYS.FEEDBACKS, data),

  clear: () => Object.values(KEYS).forEach((k) => localStorage.removeItem(k)),
};

export const genId = () => `${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

export const genReferralCode = (name, phone) =>
  (name.slice(0, 3) + phone.slice(-3)).toUpperCase();

export const generateUPILink = (amount, note = 'GameZone Session Bill') => {
  const upiId = 'gamezone@upi';
  const storeName = encodeURIComponent('GameZone Cafe');
  const txNote = encodeURIComponent(note);
  return `upi://pay?pa=${upiId}&pn=${storeName}&am=${amount.toFixed(2)}&cu=INR&tn=${txNote}`;
};

export const formatINR = (amount) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: 0 }).format(amount);

export const formatDuration = (seconds) => {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  if (h > 0) return `${h}h ${m}m ${s}s`;
  if (m > 0) return `${m}m ${s}s`;
  return `${s}s`;
};
