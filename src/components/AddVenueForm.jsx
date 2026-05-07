import React, { useState } from 'react';
import { X, PlusCircle } from 'lucide-react';
import { addVenue } from '../lib/api';

export const AddVenueForm = ({ location, onClose, onAdded }) => {
  const [name, setName] = useState('');
  const [category, setCategory] = useState('Cafe');
  const [submitting, setSubmitting] = useState(false);

  if (!location) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;

    setSubmitting(true);
    const newVenue = await addVenue({
      name,
      category,
      location: { lat: location.lat, lng: location.lng }
    });
    setSubmitting(false);
    onAdded(newVenue);
    onClose();
  };

  return (
    <div style={{
      position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
      backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 2000,
      display: 'flex', alignItems: 'center', justifyContent: 'center'
    }}>
      <div className="panel" style={{ width: '100%', maxWidth: '400px', position: 'relative' }}>
        <button className="btn-close" onClick={onClose}><X size={20} /></button>
        
        <h2 style={{ marginBottom: '8px' }}>Add New Spot</h2>
        <p style={{ color: 'var(--text-muted)', marginBottom: '24px', fontSize: '0.9rem' }}>
          Pin at {location.lat.toFixed(4)}, {location.lng.toFixed(4)}
        </p>

        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: '16px' }}>
            <label style={{ display: 'block', marginBottom: '8px', fontWeight: 600 }}>Spot Name</label>
            <input 
              type="text" 
              value={name} 
              onChange={e => setName(e.target.value)}
              placeholder="e.g. Central Park Cafe"
              required
              style={{ 
                width: '100%', padding: '12px', borderRadius: '8px', 
                border: '1px solid var(--border-color)', background: 'var(--surface-color)', color: 'var(--text-color)',
                fontFamily: 'inherit', fontSize: '1rem' 
              }}
            />
          </div>

          <div style={{ marginBottom: '24px' }}>
            <label style={{ display: 'block', marginBottom: '8px', fontWeight: 600 }}>Category</label>
            <select 
              value={category} 
              onChange={e => setCategory(e.target.value)}
              style={{ 
                width: '100%', padding: '12px', borderRadius: '8px', 
                border: '1px solid var(--border-color)', background: 'var(--surface-color)', color: 'var(--text-color)',
                fontFamily: 'inherit', fontSize: '1rem' 
              }}
            >
              <option value="Cafe">Cafe / Coffee Shop</option>
              <option value="Restaurant">Restaurant</option>
              <option value="Public">Public Facility / Library</option>
              <option value="Store">Retail / Grocery</option>
              <option value="Entertainment">Entertainment / Venue</option>
              <option value="Other">Other</option>
            </select>
          </div>

          <button type="submit" className="btn-primary" disabled={submitting}>
            {submitting ? 'Adding...' : <><PlusCircle size={18} /> Create Spot</>}
          </button>
        </form>
      </div>
    </div>
  );
};
