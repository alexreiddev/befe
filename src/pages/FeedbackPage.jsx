import React, { useState } from 'react';
import { useApp } from '../AppContext.jsx';
import Layout from '../components/Layout.jsx';

export default function FeedbackPage() {
  const { submitFeedback, navigate, showToast } = useApp();
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [text, setText] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (rating === 0) { showToast('Please select a rating', 'warning'); return; }
    submitFeedback(rating, text);
    setSubmitted(true);
  };

  if (submitted) {
    return (
      <Layout title="Feedback" showBack showBottomBar>
        <div className="page-center safe-bottom">
          <div className="auth-card text-center">
            <div style={{ fontSize: 64 }}>🙏</div>
            <h2 className="auth-title">Thank You!</h2>
            <p className="auth-sub">Your feedback helps us improve GameZone for everyone.</p>
            <button className="btn btn-primary no-select" onClick={() => navigate(-1) || history.back()}>Back to Hub</button>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout title="Feedback" showBack showBottomBar>
      <div className="page-center safe-bottom">
        <div className="feedback-card">
          <h2 className="auth-title">How was your experience?</h2>
          <p className="auth-sub">Your honest feedback makes us better</p>

          <div className="star-row">
            {[1,2,3,4,5].map((s) => (
              <button
                key={s}
                className={`star-btn no-select${s <= (hover || rating) ? ' active' : ''}`}
                onMouseEnter={() => setHover(s)}
                onMouseLeave={() => setHover(0)}
                onTouchStart={() => setRating(s)}
                onClick={() => setRating(s)}
              >
                ★
              </button>
            ))}
          </div>
          {rating > 0 && (
            <div className="rating-label">
              {['', 'Poor 😞', 'Fair 😐', 'Good 🙂', 'Great 😊', 'Amazing 🤩'][rating]}
            </div>
          )}

          <form onSubmit={handleSubmit} className="auth-form">
            <textarea
              className="input-field textarea-field"
              placeholder="Tell us more (optional)..."
              value={text}
              onChange={(e) => setText(e.target.value)}
              rows={4}
              maxLength={500}
            />
            <button type="submit" className="btn btn-primary btn-full no-select">
              Submit Feedback
            </button>
          </form>
        </div>
      </div>
    </Layout>
  );
}
