-- Migration: Create search_venues RPC

-- This function takes a lat, lng, and radius in meters, and returns matching venues sorted by distance.
-- Note: 'need_type' is included per the API spec, but since scores are cached directly on the venue natively
-- as an average, we simply return all matching venues in the radius. The client can use the specific dimension
-- it cares about or we could optionally expand this to join reviews if strictly necessary for backend filtering.

CREATE OR REPLACE FUNCTION public.search_venues(
    search_lat double precision,
    search_lng double precision,
    radius_meters double precision,
    need_type text default null
)
RETURNS SETOF public.venues
LANGUAGE plpgsql
STABLE
AS $$
BEGIN
  RETURN QUERY
  SELECT v.*
  FROM public.venues v
  -- ST_DWithin calculates if geometries are within the specified distance (meters for geography types)
  WHERE ST_DWithin(
    v.location,
    ST_SetSRID(ST_MakePoint(search_lng, search_lat), 4326)::geography,
    radius_meters
  )
  -- Order results by closest distance to the search point
  ORDER BY v.location <-> ST_SetSRID(ST_MakePoint(search_lng, search_lat), 4326)::geography;
END;
$$;
