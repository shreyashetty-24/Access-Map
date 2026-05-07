import React, { useState } from 'react';
import { Search, Info, Plus } from 'lucide-react';
import { MapOverview } from './components/MapOverview';
import { VenueDetails } from './components/VenueDetails';
import { ReviewForm } from './components/ReviewForm';
import { AddVenueForm } from './components/AddVenueForm';
import { AddMethodSelector } from './components/AddMethodSelector';

export default function App() {
  const [selectedVenue, setSelectedVenue] = useState(null);
  const [isReviewing, setIsReviewing] = useState(false);
  const [addState, setAddState] = useState('none'); // none | choosing | picking
  const [newVenueLocation, setNewVenueLocation] = useState(null);
  const [refreshCounter, setRefreshCounter] = useState(0);

  const handleMapClick = (latlng) => {
    if (addState === 'picking') {
      setNewVenueLocation(latlng);
      setAddState('none');
    } else {
      setSelectedVenue(null);
    }
  };

  const handleMethodSelect = (result) => {
    if (result === 'picking') {
      setAddState('picking');
    } else {
      setAddState('none');
      setNewVenueLocation(result);
    }
  };

  const handleNewVenueAdded = () => {
    setRefreshCounter(c => c + 1);
  };

  return (
    <>
      <div className="panel floating-search">
        <Search size={20} color="var(--text-muted)" />
        <input type="text" placeholder="Search for accessible venues..." />
      </div>

      {addState === 'choosing' && (
        <AddMethodSelector 
          onClose={() => setAddState('none')} 
          onMethodSelect={handleMethodSelect} 
        />
      )}

      {addState === 'picking' && (
        <div style={{ 
          position: 'absolute', top: '80px', left: '50%', transform: 'translateX(-50%)', 
          zIndex: 1000, background: 'var(--primary-color)', color: 'white', 
          padding: '12px 24px', borderRadius: '24px', fontWeight: 600, 
          boxShadow: '0 4px 12px rgba(0,0,0,0.2)', pointerEvents: 'none'
        }}>
          Tap anywhere on the map to place a new spot
        </div>
      )}

      <MapOverview 
        onSelectVenue={setSelectedVenue} 
        onMapClick={handleMapClick}
        venueRefreshTrigger={refreshCounter}
      />

      <div style={{ position: 'absolute', bottom: '24px', right: '24px', zIndex: 1000}}>
        <button 
          className="btn-primary" 
          style={{ 
            borderRadius: '50%', width: '64px', height: '64px', padding: 0, 
            boxShadow: '0 8px 16px rgba(79, 70, 229, 0.4)' 
          }}
          onClick={() => {
            setAddState(addState === 'none' ? 'choosing' : 'none');
            setSelectedVenue(null);
          }}
          title="Add a new venue"
        >
          <Plus size={32} />
        </button>
      </div>

      <VenueDetails 
        venue={selectedVenue} 
        onClose={() => setSelectedVenue(null)} 
        onRate={() => setIsReviewing(true)}
      />

      {isReviewing && (
        <ReviewForm 
          venue={selectedVenue} 
          onClose={() => setIsReviewing(false)} 
        />
      )}

      {newVenueLocation && (
        <AddVenueForm
          location={newVenueLocation}
          onClose={() => setNewVenueLocation(null)}
          onAdded={handleNewVenueAdded}
        />
      )}
    </>
  );
}
