import React, { useState } from 'react';
import { useApp } from '../AppContext.jsx';
import { PAGES } from '../constants.js';
import Layout from '../components/Layout.jsx';

export default function StaffLoginPage() {
  const { staffLogin, navigate, showToast } = useApp();
  const [pin, setPin] = useState('');
  const [shake, setShake] = useState(false);

  const handleDigit = (d) => {
    if (pin.length < 4) setPin((p) => p + d);
  };

  const handleDelete = () => setPin((p) => p.slice(0, -1));

  const handleSubmit = () => {
    if (pin.length !== 4) return;
    const ok = staffLogin(pin);
    if (ok) {
      navigate(PAGES.ADMIN, { replace: true });
      showToast('Staff access granted ✓', 'success');
    } else {
      setShake(true);
      setPin('');
      showToast('Incorrect PIN', 'error');
      setTimeout(() => setShake(false), 500);
    }
  };

  const DIGITS = ['1','2','3','4','5','6','7','8','9','','0','⌫'];

  return (
    <Layout title="Staff Login" showBack showBottomBar={false}>
      <div className="page-center safe-bottom">
        <div className="pin-card">
          <div className="pin-icon">🔐</div>
          <h2 className="pin-title">Enter Staff PIN</h2>

          <div className={`pin-dots${shake ? ' shake' : ''}`}>
            {[0,1,2,3].map((i) => (
              <div key={i} className={`pin-dot${i < pin.length ? ' filled' : ''}`} />
            ))}
          </div>

          <div className="numpad">
            {DIGITS.map((d, i) => (
              <button
                key={i}
                className={`num-btn no-select${d === '' ? ' invisible' : ''}`}
                onClick={() => d === '⌫' ? handleDelete() : d !== '' ? handleDigit(d) : null}
                disabled={d === ''}
              >
                {d}
              </button>
            ))}
          </div>

          <button
            className="btn btn-primary btn-full no-select"
            onClick={handleSubmit}
            disabled={pin.length !== 4}
          >
            Unlock →
          </button>
        </div>
      </div>
    </Layout>
  );
}
