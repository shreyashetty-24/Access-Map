import React, { useState } from 'react';
import { MapPin, Navigation, Search, X } from 'lucide-react';

export const AddMethodSelector = ({ onClose, onMethodSelect }) => {
  const [address, setAddress] = useState('');
  const [searching, setSearching] = useState(false);

  const handleCurrentLocation = () => {
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        position => {
          onMethodSelect({ lat: position.coords.latitude, lng: position.coords.longitude });
        },
        error => {
          alert('Error getting location: ' + error.message);
        }
      );
    } else {
      alert("Geolocation is not supported by your browser");
    }
  };

  const handleAddressSearch = async (e) => {
    e.preventDefault();
    if (!address.trim()) return;
    setSearching(true);
    try {
      // Using OpenStreetMap Nominatim for free geocoding
      const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(address)}`);
      const data = await res.json();
      if (data && data.length > 0) {
        onMethodSelect({ lat: parseFloat(data[0].lat), lng: parseFloat(data[0].lon) });
      } else {
        alert("Address not found. Please try being more specific.");
      }
    } catch (err) {
      alert("Error searching address");
    }
    setSearching(false);
  };

  return (
    <div style={{
      position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
      backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 2000,
      display: 'flex', alignItems: 'center', justifyContent: 'center'
    }}>
      <div className="panel" style={{ width: '100%', maxWidth: '400px', position: 'relative' }}>
        <button className="btn-close" onClick={onClose}><X size={20} /></button>
        <h2 style={{ marginBottom: '16px' }}>Add a New Spot</h2>
        
        <button 
          className="btn-primary" 
          style={{ marginBottom: '12px', background: 'var(--surface-color)', color: 'var(--text-color)', border: '1px solid var(--border-color)', justifyContent: 'flex-start' }}
          onClick={handleCurrentLocation}
        >
          <Navigation size={18} color="var(--primary-color)" /> Use Current Location
        </button>

        <button 
          className="btn-primary" 
          style={{ marginBottom: '24px', background: 'var(--surface-color)', color: 'var(--text-color)', border: '1px solid var(--border-color)', justifyContent: 'flex-start' }}
          onClick={() => onMethodSelect('picking')}
        >
          <MapPin size={18} color="var(--primary-color)" /> Pick on Map
        </button>

        <div style={{ position: 'relative', borderTop: '1px solid var(--border-color)', paddingTop: '24px' }}>
          <form onSubmit={handleAddressSearch}>
            <label style={{ display: 'block', marginBottom: '8px', fontWeight: 600 }}>Or enter an address</label>
            <div style={{ display: 'flex', gap: '8px' }}>
              <input 
                type="text" 
                value={address}
                onChange={e => setAddress(e.target.value)}
                placeholder="123 Main St..."
                style={{ 
                  flexGrow: 1, padding: '12px', borderRadius: '8px', 
                  border: '1px solid var(--border-color)', background: 'var(--surface-color)', color: 'var(--text-color)',
                  fontFamily: 'inherit', fontSize: '1rem' 
                }}
              />
              <button disabled={searching} type="submit" style={{ padding: '0 16px', borderRadius: '8px', background: 'var(--primary-color)', color: 'white', border: 'none', cursor: 'pointer' }}>
                <Search size={20} />
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
