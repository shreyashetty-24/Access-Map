import React from 'react';
import { X, Navigation, Star, FileText, CheckCircle2, AlertTriangle, AlertCircle } from 'lucide-react';
import { clsx } from 'clsx';

export const VenueDetails = ({ venue, onClose, onRate }) => {
  if (!venue) return null;

  const scoreColor = (val) => {
    if (val >= 4.5) return 'fill-excellent';
    if (val >= 3.5) return 'fill-good';
    return 'fill-poor';
  };

  const renderConfidenceBadge = (conf) => {
    if (conf === 'high') return <span style={{ color: 'var(--score-excellent)', display: 'flex', alignItems: 'center', gap: '4px' }}><CheckCircle2 size={14}/> High Confidence</span>;
    if (conf === 'medium') return <span style={{ color: 'var(--score-good)', display: 'flex', alignItems: 'center', gap: '4px' }}><AlertTriangle size={14}/> Medium Confidence</span>;
    return <span style={{ color: 'var(--score-poor)', display: 'flex', alignItems: 'center', gap: '4px' }}><AlertCircle size={14}/> Low Confidence</span>;
  };

  return (
    <div className={clsx("panel venue-details-drawer", venue && "visible")}>
      <button className="btn-close" onClick={onClose} aria-label="Close">
        <X size={20} />
      </button>

      {venue.photos?.[0] && (
        <img 
          src={venue.photos[0]} 
          alt={venue.name} 
          style={{ width: '100%', height: '160px', objectFit: 'cover', borderRadius: '16px', marginBottom: '16px' }}
        />
      )}

      <div className="venue-header">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <h2 style={{ flex: 1, paddingRight: '12px' }}>{venue.name}</h2>
          {venue.average_scores?.display_score !== undefined && (
            <div style={{ background: 'var(--primary-color)', color: 'white', padding: '4px 12px', borderRadius: '16px', fontWeight: 700, fontSize: '1.2rem', textAlign: 'center', boxShadow: '0 4px 8px rgba(79, 70, 229, 0.3)' }}>
              {venue.average_scores.display_score.toFixed(1)}
            </div>
          )}
        </div>
        <div className="venue-category" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span>{venue.category} • {venue.review_count} Reviews</span>
          {venue.average_scores?.confidence && (
            <span style={{ fontSize: '0.8rem', fontWeight: 600 }}>{renderConfidenceBadge(venue.average_scores.confidence)}</span>
          )}
        </div>
      </div>

      <div className="score-grid">
        {Object.entries(venue.average_scores)
          .filter(([k]) => !['display_score', 'confidence', 'rawCompositeScore'].includes(k))
          .map(([key, val]) => (
          <div key={key} className="score-item">
            <span className="score-label">{key}</span>
            <div className="score-value">
              <span className="score-number">{val.toFixed(1)}</span>
              <span className="score-max">/ 5.0</span>
            </div>
            <div className="progress-bg">
              <div 
                className={`progress-fill ${scoreColor(val)}`} 
                style={{ width: `${(val / 5) * 100}%` }}
              ></div>
            </div>
          </div>
        ))}
      </div>

      <button className="btn-primary" onClick={() => onRate(venue)}>
        <Star size={18} />
        Rate this Location
      </button>
    </div>
  );
};
