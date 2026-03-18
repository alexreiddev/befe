export const HOURLY_RATE = 100; // ₹100 per hour
export const FOUNDERS_LIMIT = 50;
export const FOUNDERS_DISCOUNT = 0.15; // 15%
export const STAMPS_PER_FREE_HOUR = 10;
export const ADMIN_PIN = '1234';
export const STORE_UPI_ID = 'gamezone@upi'; // Change to real UPI ID
export const STORE_NAME = 'GameZone Cafe';
export const WHATSAPP_GROUP_LINK = 'https://chat.whatsapp.com/REPLACE_WITH_REAL_GROUP'; // Replace
export const WHATSAPP_NUMBER = '919999999999'; // Replace with real number

export const PAGES = {
  WELCOME: 'welcome',
  PHONE_ENTRY: 'phone-entry',
  REGISTRATION: 'registration',
  HUB: 'hub',
  SESSION: 'session',
  ORDER_FOOD: 'order-food',
  MY_ORDERS: 'my-orders',
  MY_STAMPS: 'my-stamps',
  COMMUNITY: 'community',
  FEEDBACK: 'feedback',
  PROFILE: 'profile',
  STAFF_LOGIN: 'staff-login',
  ADMIN: 'admin',
};

export const ORDER_STATUS = {
  PENDING: 'Pending',
  PREPARING: 'Preparing',
  READY: 'Ready',
  DELIVERED: 'Delivered',
};

export const INITIAL_MENU = [
  { id: 'm1', name: 'Masala Chai', price: 30, category: 'Beverages', description: 'Hot spiced tea', available: true, emoji: '☕' },
  { id: 'm2', name: 'Cold Coffee', price: 60, category: 'Beverages', description: 'Chilled coffee blend', available: true, emoji: '🧋' },
  { id: 'm3', name: 'Energy Drink', price: 80, category: 'Beverages', description: 'Power boost drink', available: true, emoji: '⚡' },
  { id: 'm4', name: 'Fresh Lime Soda', price: 40, category: 'Beverages', description: 'Refreshing lime soda', available: true, emoji: '🍋' },
  { id: 'm5', name: 'Mango Shake', price: 70, category: 'Beverages', description: 'Fresh mango milkshake', available: true, emoji: '🥭' },
  { id: 'm6', name: 'Samosa (2 pcs)', price: 25, category: 'Snacks', description: 'Crispy fried samosas', available: true, emoji: '🥟' },
  { id: 'm7', name: 'Popcorn', price: 35, category: 'Snacks', description: 'Butter caramel popcorn', available: true, emoji: '🍿' },
  { id: 'm8', name: 'French Fries', price: 70, category: 'Snacks', description: 'Crispy golden fries', available: true, emoji: '🍟' },
  { id: 'm9', name: 'Veg Sandwich', price: 90, category: 'Snacks', description: 'Grilled veg sandwich', available: true, emoji: '🥪' },
  { id: 'm10', name: 'Paneer Tikka', price: 120, category: 'Snacks', description: 'Spiced grilled paneer', available: true, emoji: '🧀' },
  { id: 'm11', name: 'Gaming Combo', price: 130, category: 'Combos', description: 'Any drink + Fries', available: true, emoji: '🎮' },
  { id: 'm12', name: 'Meal Deal', price: 160, category: 'Combos', description: 'Sandwich + Drink + Snack', available: true, emoji: '🍱' },
  { id: 'm13', name: 'Squad Pack', price: 280, category: 'Combos', description: '4 drinks + 2 snacks (group deal)', available: true, emoji: '👾' },
];

export const GAME_RECOMMENDATIONS = [
  { id: 'g1', name: 'Valorant', genre: 'FPS', rating: 4.8, players: '1-5', emoji: '🎯', tip: 'Perfect for competitive squads' },
  { id: 'g2', name: 'CS2', genre: 'FPS', rating: 4.7, players: '1-5', emoji: '💣', tip: 'Classic tactical shooter' },
  { id: 'g3', name: 'Fortnite', genre: 'Battle Royale', rating: 4.5, players: '1-4', emoji: '🏗️', tip: 'Great for casual sessions' },
  { id: 'g4', name: 'FIFA 25', genre: 'Sports', rating: 4.6, players: '1-2', emoji: '⚽', tip: 'Head-to-head on big screens' },
  { id: 'g5', name: 'GTA V', genre: 'Open World', rating: 4.9, players: '1-4', emoji: '🚗', tip: 'Long sessions, bring snacks!' },
  { id: 'g6', name: 'Minecraft', genre: 'Sandbox', rating: 4.8, players: '1-8', emoji: '⛏️', tip: 'Build together on LAN' },
  { id: 'g7', name: 'Tekken 8', genre: 'Fighting', rating: 4.7, players: '1-2', emoji: '🥊', tip: 'Best with controller' },
  { id: 'g8', name: 'Among Us', genre: 'Party', rating: 4.4, players: '4-10', emoji: '🚀', tip: 'Perfect for groups of 6+' },
];
