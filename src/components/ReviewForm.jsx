import React, { useState } from 'react';
import { X, Send } from 'lucide-react';
import { submitReview } from '../lib/api';

export const ReviewForm = ({ venue, onClose }) => {
  const [needType, setNeedType] = useState('wheelchair');
  const [scores, setScores] = useState({
    entrance: 3, restroom: 3, parking: 3, seating: 3, signage: 3, staff: 3
  });
  const [submitting, setSubmitting] = useState(false);

  if (!venue) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    await submitReview(venue.id, { needType, scores });
    setSubmitting(false);
    onClose();
  };

  const handleScoreChange = (dim, val) => {
    setScores(prev => ({ ...prev, [dim]: parseInt(val) }));
  };

  return (
    <div style={{
      position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
      backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 2000,
      display: 'flex', alignItems: 'center', justifyContent: 'center'
    }}>
      <div className="panel" style={{ width: '100%', maxWidth: '480px', position: 'relative' }}>
        <button className="btn-close" onClick={onClose}><X size={20} /></button>
        
        <h2 style={{ marginBottom: '8px' }}>Review {venue.name}</h2>
        <p style={{ color: 'var(--text-muted)', marginBottom: '24px', fontSize: '0.9rem' }}>
          Your feedback powers AccessMap and helps others navigate safely.
        </p>

        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: '24px' }}>
            <label style={{ display: 'block', marginBottom: '8px', fontWeight: 600 }}>Primary Need Context</label>
            <select 
              value={needType} 
              onChange={e => setNeedType(e.target.value)}
              style={{ 
                width: '100%', padding: '12px', borderRadius: '8px', 
                border: '1px solid var(--border-color)', background: 'var(--surface-color)', color: 'var(--text-color)',
                fontFamily: 'inherit', fontSize: '1rem' 
              }}
            >
              <option value="wheelchair">Wheelchair User</option>
              <option value="cane">White Cane / Blind</option>
              <option value="low_vision">Low Vision</option>
              <option value="walker">Walker / Limited Mobility</option>
              <option value="neurodivergent">Neurodivergent / Sensory</option>
            </select>
          </div>

          <div className="score-grid" style={{ marginTop: 0, marginBottom: '24px' }}>
            {Object.keys(scores).map(dim => (
              <div key={dim} style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <span className="score-label">{dim}</span>
                <input 
                  type="range" min="1" max="5" step="1" 
                  value={scores[dim]} 
                  onChange={e => handleScoreChange(dim, e.target.value)}
                  style={{ width: '100%' }}
                />
                <div style={{ textAlign: 'right', fontSize: '0.85rem', fontWeight: 600 }}>{scores[dim]} / 5</div>
              </div>
            ))}
          </div>

          <button type="submit" className="btn-primary" disabled={submitting}>
            {submitting ? 'Submitting...' : <><Send size={18} /> Submit Review</>}
          </button>
        </form>
      </div>
    </div>
  );
};
