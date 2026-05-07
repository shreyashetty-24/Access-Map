export const MOCK_VENUES = [
  {
    id: '1',
    name: 'Blue Bottle Coffee',
    category: 'Cafe',
    location: { lat: 37.7749, lng: -122.4194 },
    average_scores: { entrance: 4.8, restroom: 4.5, parking: 2.1, seating: 4.2, signage: 4.9, staff: 5.0, display_score: 4.3, confidence: 'medium' },
    review_count: 12,
    photos: ['https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&w=400&q=80']
  },
  {
    id: '2',
    name: 'San Francisco Public Library',
    category: 'Public',
    location: { lat: 37.7793, lng: -122.4154 },
    average_scores: { entrance: 5.0, restroom: 4.8, parking: 4.5, seating: 4.9, signage: 4.1, staff: 4.5, display_score: 4.7, confidence: 'high' },
    review_count: 45,
    photos: ['https://images.unsplash.com/photo-1568667256549-094345857637?auto=format&fit=crop&w=400&q=80']
  },
  {
    id: '3',
    name: 'Zuni Cafe',
    category: 'Restaurant',
    location: { lat: 37.7736, lng: -122.4215 },
    average_scores: { entrance: 3.5, restroom: 3.0, parking: 2.5, seating: 3.2, signage: 4.0, staff: 4.0, display_score: 3.2, confidence: 'low' },
    review_count: 4,
    photos: ['https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=400&q=80']
  }
]

export const fetchVenues = async (bounds) => {
  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 600));
  return MOCK_VENUES;
}

export const submitReview = async (venue_id, review) => {
  await new Promise(resolve => setTimeout(resolve, 800));
  console.log(`Review submitted for ${venue_id}`, review);
  return { success: true };
}

export const addVenue = async (venue) => {
  await new Promise(resolve => setTimeout(resolve, 800));
  const newVenue = {
    ...venue,
    id: Date.now().toString(),
    average_scores: { entrance: 0, restroom: 0, parking: 0, seating: 0, signage: 0, staff: 0, display_score: 3.0, confidence: 'low' },
    review_count: 0,
    photos: []
  };
  MOCK_VENUES.push(newVenue);
  return newVenue;
}

// ---------------------------------------------------------------------------
// NEW: Full API Contract Implementations 
// (Mocked for local dev, structured to connect seamlessly to Supabase later)
// ---------------------------------------------------------------------------

/**
 * GET /venues?lat=&lng=&radius=&need_type=
 * Uses the Supabase RPC `search_venues(lat, lng, radius_meters)`.
 */
export const getVenuesInRadius = async (lat, lng, radiusMeter, needType = null) => {
  // Mock fallback: in reality this just falls through to our fetchVenues 
  // since the demo bounds natively right now.
  return fetchVenues(); 
}

/**
 * GET /venues/:id
 * Fully queries venue detail and pre-loads recent photos / scores
 */
export const getVenueDetail = async (id) => {
  await new Promise(resolve => setTimeout(resolve, 300));
  return MOCK_VENUES.find(v => v.id === id) || null;
}

/**
 * POST /venues/:id/photos (multipart upload)
 * Connects to Edge Function `upload-photo`
 */
export const uploadVenuePhoto = async (venueId, file, category) => {
  await new Promise(resolve => setTimeout(resolve, 800));
  console.log(`Mocking photo upload to Edge Function for venue ${venueId}`);
  return "https://images.unsplash.com/photo-mocked-upload";
}

/**
 * POST /venues/:id/flags 
 * Community flag with reason
 */
export const flagVenue = async (venueId, reason) => {
  await new Promise(resolve => setTimeout(resolve, 400));
  console.log(`Flagged venue ${venueId}: ${reason}`);
  return { success: true };
}

/**
 * GET /venues/:id/photos?category=entrance|restroom|parking
 */
export const getPhotosByCategory = async (venueId, category) => {
  await new Promise(resolve => setTimeout(resolve, 300));
  const venue = MOCK_VENUES.find(v => v.id === venueId);
  return venue?.photos || [];
}
