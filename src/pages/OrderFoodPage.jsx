import React, { useState } from 'react';
import { useApp } from '../AppContext.jsx';
import { PAGES } from '../constants.js';
import { formatINR } from '../storage.js';
import Layout from '../components/Layout.jsx';

const CATEGORIES = ['All', 'Beverages', 'Snacks', 'Combos'];

export default function OrderFoodPage() {
  const { state, addToCart, removeFromCart, clearCart, placeOrder, navigate, showModal, showToast } = useApp();
  const [activeCategory, setActiveCategory] = useState('All');
  const [showCart, setShowCart] = useState(false);

  const cart = state.cart;
  const cartTotal = cart.reduce((s, i) => s + i.price * i.qty, 0);
  const cartCount = cart.reduce((s, i) => s + i.qty, 0);

  const items = state.menuItems.filter(
    (m) => m.available && (activeCategory === 'All' || m.category === activeCategory)
  );

  const getQty = (id) => cart.find((c) => c.id === id)?.qty || 0;

  const handlePlaceOrder = () => {
    if (cart.length === 0) { showToast('Cart is empty!', 'warning'); return; }
    showModal({
      icon: '🍽️',
      title: 'Confirm Order',
      message: `${cartCount} items · Total: ${formatINR(cartTotal)}`,
      actions: [
        { label: 'Cancel', variant: 'btn-ghost' },
        {
          label: 'Place Order ✓',
          variant: 'btn-primary',
          onPress: () => {
            placeOrder(cart);
            navigate(PAGES.MY_ORDERS);
          },
        },
      ],
    });
  };

  return (
    <Layout title="Order Food" showBack showBottomBar>
      <div className="order-page">
        <div className="category-bar">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              className={`cat-btn no-select${activeCategory === cat ? ' active' : ''}`}
              onClick={() => setActiveCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="menu-list">
          {items.map((item) => {
            const qty = getQty(item.id);
            return (
              <div key={item.id} className="menu-item-card">
                <div className="menu-item-emoji">{item.emoji}</div>
                <div className="menu-item-info">
                  <div className="menu-item-name">{item.name}</div>
                  <div className="menu-item-desc">{item.description}</div>
                  <div className="menu-item-price">{formatINR(item.price)}</div>
                </div>
                <div className="qty-control">
                  {qty > 0 ? (
                    <>
                      <button className="qty-btn no-select" onClick={() => removeFromCart(item.id)}>−</button>
                      <span className="qty-count">{qty}</span>
                      <button className="qty-btn no-select" onClick={() => addToCart(item)}>+</button>
                    </>
                  ) : (
                    <button className="btn-add no-select" onClick={() => addToCart(item)}>ADD</button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {cartCount > 0 && (
          <div className="cart-footer safe-bottom">
            <div className="cart-summary" onClick={() => setShowCart(!showCart)}>
              <span className="cart-count">{cartCount} items</span>
              <span className="cart-total">{formatINR(cartTotal)}</span>
            </div>
            <button className="btn btn-primary no-select" onClick={handlePlaceOrder}>
              Place Order →
            </button>
          </div>
        )}
      </div>
    </Layout>
  );
}
