# Supabase Setup Guide

## Prerequisites
1. Create a Supabase account at https://supabase.com
2. Create a new project
3. Get your project credentials from Settings > API

## Environment Variables

Copy `.env.example` to `.env.local` and fill in your Supabase credentials:

```env
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key-here
```

## Database Schema

Run these SQL commands in your Supabase SQL editor to set up the database:

### Users Table
```sql
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) UNIQUE NOT NULL,
  created_at TIMESTAMP DEFAULT now(),
  updated_at TIMESTAMP DEFAULT now()
);

CREATE INDEX idx_users_email ON users(email);
```

### Saved Locations Table
```sql
CREATE TABLE saved_locations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  place_id VARCHAR(255),
  name VARCHAR(255) NOT NULL,
  country VARCHAR(255),
  lat DECIMAL(10, 8) NOT NULL,
  lng DECIMAL(11, 8) NOT NULL,
  category VARCHAR(50) DEFAULT 'bookmark',
  notes TEXT,
  created_at TIMESTAMP DEFAULT now()
);

CREATE INDEX idx_saved_locations_user_id ON saved_locations(user_id);
CREATE INDEX idx_saved_locations_place_id ON saved_locations(place_id);
```

### Tourist Places Table
```sql
CREATE TABLE tourist_places (
  id VARCHAR(255) PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  country VARCHAR(255) NOT NULL,
  lat DECIMAL(10, 8) NOT NULL,
  lng DECIMAL(11, 8) NOT NULL,
  description TEXT,
  best_time VARCHAR(255),
  highlights TEXT[] DEFAULT ARRAY[]::TEXT[],
  rating DECIMAL(2, 1) DEFAULT 4.5,
  reviews_count INTEGER DEFAULT 0,
  category VARCHAR(255),
  is_verified BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT now()
);

CREATE INDEX idx_tourist_places_location ON tourist_places(lat, lng);
CREATE INDEX idx_tourist_places_country ON tourist_places(country);
```

### Bookings Table
```sql
CREATE TABLE bookings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  guide_id VARCHAR(255),
  destination VARCHAR(255) NOT NULL,
  date DATE NOT NULL,
  duration VARCHAR(50),
  group_size VARCHAR(50),
  status VARCHAR(50) DEFAULT 'pending',
  created_at TIMESTAMP DEFAULT now(),
  updated_at TIMESTAMP DEFAULT now()
);

CREATE INDEX idx_bookings_user_id ON bookings(user_id);
CREATE INDEX idx_bookings_status ON bookings(status);
```

## Row Level Security (RLS)

Enable RLS for all tables for security:

### Saved Locations RLS
```sql
ALTER TABLE saved_locations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own saved locations"
  ON saved_locations FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own saved locations"
  ON saved_locations FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their own saved locations"
  ON saved_locations FOR DELETE
  USING (auth.uid() = user_id);
```

### Tourist Places RLS
```sql
ALTER TABLE tourist_places ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view tourist places"
  ON tourist_places FOR SELECT
  USING (true);
```

### Bookings RLS
```sql
ALTER TABLE bookings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own bookings"
  ON bookings FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create bookings"
  ON bookings FOR INSERT
  WITH CHECK (auth.uid() = user_id);
```

## Seed Data

Insert initial tourist places:

```sql
INSERT INTO tourist_places (id, name, country, lat, lng, description, best_time, highlights, rating, category, is_verified) VALUES
('paris', 'Paris, France', 'France', 48.8566, 2.3522, 'Romantic city known for art, gastronomy, and iconic landmarks.', 'Apr - Jun, Sep - Oct', ARRAY['Eiffel Tower', 'Louvre Museum', 'Seine River'], 4.8, 'Cultural', true),
('tokyo', 'Tokyo, Japan', 'Japan', 35.6762, 139.6503, 'Vibrant metropolis blending tradition and futurism.', 'Mar - May, Sep - Nov', ARRAY['Shibuya', 'Senso-ji', 'Tsukiji'], 4.9, 'Modern', true),
('newyork', 'New York, USA', 'USA', 40.7128, -74.006, 'Bustling city with world-class museums, parks, and cuisine.', 'Apr - Jun, Sep - Nov', ARRAY['Statue of Liberty', 'Central Park', 'Broadway'], 4.7, 'Urban', true),
('bali', 'Bali, Indonesia', 'Indonesia', -8.3405, 115.092, 'Tropical island famous for beaches, culture, and rice terraces.', 'Apr - Oct', ARRAY['Beaches', 'Ubud', 'Temples'], 4.8, 'Tropical', true),
('barcelona', 'Barcelona, Spain', 'Spain', 41.3851, 2.1734, 'Coastal city known for Gaudí architecture and lively food scene.', 'May - Jun, Sep - Oct', ARRAY['Sagrada Família', 'Park Güell', 'La Rambla'], 4.8, 'Beach & Culture', true),
('dubai', 'Dubai, UAE', 'UAE', 25.2048, 55.2708, 'Modern city with luxury shopping, architecture and desert experiences.', 'Nov - Mar', ARRAY['Burj Khalifa', 'Desert Safaris', 'Palm Jumeirah'], 4.6, 'Luxury', true),
('london', 'London, UK', 'United Kingdom', 51.5074, -0.1278, 'Historic capital with museums, royal palaces, and vibrant theatre.', 'Apr - Jun, Sep - Oct', ARRAY['British Museum', 'Tower of London', 'West End'], 4.9, 'Historical', true),
('rome', 'Rome, Italy', 'Italy', 41.9028, 12.4964, 'Ancient city rich in history, art and cuisine.', 'Apr - Jun, Sep - Oct', ARRAY['Colosseum', 'Vatican', 'Roman Forum'], 4.9, 'Historical', true),
('sydney', 'Sydney, Australia', 'Australia', -33.8688, 151.2093, 'Harbour city with iconic skyline and coastal lifestyle.', 'Sep - Nov, Mar - May', ARRAY['Opera House', 'Harbour Bridge', 'Bondi Beach'], 4.8, 'Coastal', true),
('capetown', 'Cape Town, South Africa', 'South Africa', -33.9249, 18.4241, 'Coastal city with dramatic landscapes and wine regions.', 'Nov - Mar', ARRAY['Table Mountain', 'V&A Waterfront', 'Robben Island'], 4.7, 'Coastal', true);
```

## API Endpoints

The backend is configured to use Supabase for data persistence. API endpoints will be added for:

- `GET /api/locations/nearby` - Get nearby tourist places
- `GET /api/locations/:id` - Get location details
- `POST /api/saved-locations` - Save a location
- `GET /api/saved-locations` - Get user's saved locations
- `DELETE /api/saved-locations/:id` - Delete saved location
- `GET /api/tourist-places` - Get all verified tourist places

## Testing

Once configured, test by:
1. Running `npm run dev`
2. Navigate to the Location page
3. Verify map loads with Leaflet
4. Try saving a location (requires authentication)
