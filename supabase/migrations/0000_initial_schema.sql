-- Enable PostGIS extension for geospatial queries
create extension if not exists postgis schema extensions;

-- Table: venues
create table if not exists public.venues (
    id uuid primary key default gen_random_uuid(),
    name text not null,
    description text,
    category text,
    -- PostGIS geometry for lat/lng queries (e.g. ST_DWithin)
    location geography(POINT) not null,
    -- Denormalized/cached scores (calculated asynchronously)
    -- JSON structure: { "entrance": 4.5, "restroom": 3.8, "pathways": 4.1, "lighting": 5.0, "sound": 3.5, "service": 4.0 }
    average_scores jsonb default '{}'::jsonb,
    review_count integer default 0,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Index for fast spatial queries
create index if not exists venues_location_idx on public.venues using GIST (location);

-- Table: reviews
create table if not exists public.reviews (
    id uuid primary key default gen_random_uuid(),
    venue_id uuid references public.venues(id) on delete cascade not null,
    user_id uuid, -- Would reference auth.users in a real app
    -- User's primary mobility need context (e.g. 'wheelchair', 'cane', 'low_vision', 'walker', 'neurodivergent')
    need_type text not null,
    -- User's scores for this venue (1-5 range)
    scores jsonb not null,
    notes text,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Table: photos
create table if not exists public.photos (
    id uuid primary key default gen_random_uuid(),
    venue_id uuid references public.venues(id) on delete cascade not null,
    review_id uuid references public.reviews(id) on delete set null,
    url text not null,
    category text not null, -- ('entrance', 'restroom', 'parking')
    created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Table: flags (Community flagging for stale data/spam)
create table if not exists public.flags (
    id uuid primary key default gen_random_uuid(),
    venue_id uuid references public.venues(id) on delete cascade,
    review_id uuid references public.reviews(id) on delete cascade,
    reason text not null,
    status text default 'pending', -- ('pending', 'reviewed', 'dismissed')
    created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Supabase webhook trigger to call Edge Function
-- We trigger an HTTP request to Edge Function on new review insert
-- Note: In a production Supabase project, you would create the webhook via the dashboard or using the pg_net extension payload.
-- Here is an example of what that trigger looks like conceptually:

/*
CREATE TRIGGER "recompute_scores_webhook"
AFTER INSERT ON "public"."reviews"
FOR EACH ROW
EXECUTE FUNCTION "supabase_functions"."http_request"(
  'http://[PROJECT_REF].functions.supabase.co/compute-scores',
  'POST',
  '{"Content-type":"application/json"}',
  '{}',
  '1000'
);
*/
