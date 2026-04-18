-- Goa 2026 — shared trip features schema
-- Run this in Supabase SQL Editor: https://supabase.com/dashboard/project/qiagknptvulmxsgmkbwc/sql

-- ============= PACKING =============
create table if not exists packing_items (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  category text not null default 'other',
  assigned_to text,
  checked boolean not null default false,
  created_by text not null,
  created_at timestamptz not null default now()
);

alter table packing_items enable row level security;

drop policy if exists "anon_all_packing" on packing_items;
create policy "anon_all_packing" on packing_items
  for all to anon using (true) with check (true);

-- ============= BOOKINGS =============
create table if not exists bookings (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  type text not null default 'other',
  confirmation text,
  url text,
  notes text,
  date date,
  created_by text not null,
  created_at timestamptz not null default now()
);

alter table bookings enable row level security;

drop policy if exists "anon_all_bookings" on bookings;
create policy "anon_all_bookings" on bookings
  for all to anon using (true) with check (true);

-- ============= WISHLIST =============
create table if not exists wishlist_items (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  category text not null default 'other',
  url text,
  notes text,
  votes text[] not null default '{}',
  created_by text not null,
  created_at timestamptz not null default now()
);

alter table wishlist_items enable row level security;

drop policy if exists "anon_all_wishlist" on wishlist_items;
create policy "anon_all_wishlist" on wishlist_items
  for all to anon using (true) with check (true);

-- ============= STOPS (itinerary) =============
create table if not exists stops (
  id uuid primary key default gen_random_uuid(),
  day int not null check (day between 1 and 4),
  name text not null,
  type text not null default 'other',
  lat double precision not null,
  lng double precision not null,
  time text not null,
  note text,
  who text not null default 'all',
  order_index int not null default 0,
  created_by text,
  created_at timestamptz not null default now()
);

create index if not exists stops_day_order_idx on stops (day, order_index);

alter table stops enable row level security;

drop policy if exists "anon_all_stops" on stops;
create policy "anon_all_stops" on stops
  for all to anon using (true) with check (true);

-- ============= SEED STOPS (run once) =============
-- Only inserts if table is empty so re-running the script is safe.
insert into stops (day, name, type, lat, lng, time, note, who, order_index)
select * from (values
  (1, 'Mapusa Bus Stand', 'transport', 15.5928, 73.8096, '9:30 AM', 'Drop-off from Hyderabad overnight bus. Grab breakfast nearby.', 'all', 0),
  (1, 'Scooty Rental', 'transport', 15.5928, 73.8096, '10:00 AM', 'Rent 2-3 scooties ~₹300-400/day each. Negotiate a 3-day rate.', 'all', 1),
  (1, 'Airbnb – Candolim (Abura)', 'stay', 15.5097, 73.7839, '10:30 AM', 'Request early check-in from Cuckoobarra Homes. Drop bags, freshen up.', 'all', 2),
  (1, 'Baga Beach Water Sports', 'activity', 15.5560, 73.7514, '11:30 AM', 'Parasailing, jet ski, banana boat, bumper ride. Agree ALL prices upfront — don''t fall for mid-activity upsells.', 'all', 3),
  (1, 'Club Tito''s', 'nightlife', 15.5563, 73.7532, '9:00 PM', 'Take auto/cab — don''t ride scooties. Entry ₹2000/person redeemable on drinks & food. Gets packed after 10 PM.', 'all', 4),
  (2, 'Morjim Beach', 'beach', 15.6350, 73.7317, '10:00 AM', 'Peaceful turtle nesting beach, barely any crowd. Perfect morning hangover cure.', 'all', 0),
  (2, 'Ashwem Beach', 'beach', 15.6568, 73.7225, '12:00 PM', 'Cleaner and more upscale. Ride along the coast from Morjim.', 'all', 1),
  (2, 'La Plage Shack', 'food', 15.6574, 73.7221, '1:00 PM', 'Legendary French-run beach shack at Ashwem. Great food and drinks right on the sand.', 'all', 2),
  (2, 'Spicy Mama''s Cooking Class', 'activity', 15.5612, 73.7819, '3:00 PM', '2-hour private Goan cooking class — curries, chutneys, breads. She sends recipes home too. Book in advance: +91 91123 71428.', 'karan', 3),
  (3, 'Little Vagator Beach', 'beach', 15.5990, 73.7440, '11:00 AM', 'Rocky, dramatic cliffs, much quieter than Baga. Stunning views.', 'all', 0),
  (3, 'Curlies Shack', 'food', 15.5760, 73.7380, '1:00 PM', 'Iconic beach shack at Anjuna. Great food, cold beers, right on the beach.', 'all', 1),
  (3, 'Sublime, Vagator', 'food', 15.5993, 73.7434, '5:00 PM', 'Perfect sunset spot. Drinks and good vibes overlooking the Arabian Sea.', 'all', 2),
  (4, 'Airbnb Checkout', 'stay', 15.5097, 73.7839, '10:00 AM', 'Return scooties before checkout. Pack up by 10 AM.', 'all', 0),
  (4, 'Goa International Airport (GOX)', 'transport', 15.3808, 73.8314, '1:00 PM', 'Star Air S5 211 → Hyderabad via Shivamogga. Departs 3:40 PM. Reach by 1 PM.', 'all', 1)
) as v(day, name, type, lat, lng, time, note, who, order_index)
where not exists (select 1 from stops);

-- Enable realtime (idempotent — skips tables already in the publication)
do $$
declare
  t text;
begin
  foreach t in array array['packing_items', 'bookings', 'wishlist_items', 'stops']
  loop
    if not exists (
      select 1 from pg_publication_tables
      where pubname = 'supabase_realtime'
        and schemaname = 'public'
        and tablename = t
    ) then
      execute format('alter publication supabase_realtime add table %I', t);
    end if;
  end loop;
end $$;
