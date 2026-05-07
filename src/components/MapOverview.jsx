import React, { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMapEvents } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { fetchVenues } from '../lib/api';

// Fix weird leaflet icon issue in standard react build
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-shadow.png',
});

const MapEvents = ({ onBoundsChange, onMapClick }) => {
  useMapEvents({
    moveend: (e) => {
      if (onBoundsChange) onBoundsChange(e.target.getBounds());
    },
    click: (e) => {
      if (onMapClick) onMapClick(e.latlng);
    }
  });
  return null;
};

export const MapOverview = ({ onSelectVenue, onMapClick, venueRefreshTrigger }) => {
  const [venues, setVenues] = useState([]);

  useEffect(() => {
    const loadData = async () => {
      const data = await fetchVenues();
      setVenues([...data]);
    };
    loadData();
  }, [venueRefreshTrigger]);

  return (
    <div className="map-container">
      <MapContainer 
        center={[37.7749, -122.4194]} 
        zoom={14} 
        zoomControl={false}
        style={{ height: '100%', width: '100%' }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a>'
          url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
        />
        <MapEvents 
          onBoundsChange={(bounds) => console.log('Bounds changed', bounds)} 
          onMapClick={onMapClick} 
        />
        
        {venues.map(v => (
          <Marker 
            key={v.id} 
            position={[v.location.lat, v.location.lng]}
            eventHandlers={{
              click: () => onSelectVenue(v)
            }}
          >
            <Popup>
              <strong>{v.name}</strong><br/>
              {v.category}
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
};
