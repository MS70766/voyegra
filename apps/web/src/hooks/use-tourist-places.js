import { useMemo } from 'react';
// Curated list of verified tourist places
const TOURIST_PLACES = [
    { id: 'paris', name: 'Paris, France', lat: 48.8566, lng: 2.3522, country: 'France', bestTime: 'Apr - Jun, Sep - Oct', highlights: ['Eiffel Tower', 'Louvre Museum', 'Seine River'], description: 'Romantic city known for art, gastronomy, and iconic landmarks.', rating: 4.8, verified: true, category: 'Cultural' },
    { id: 'tokyo', name: 'Tokyo, Japan', lat: 35.6762, lng: 139.6503, country: 'Japan', bestTime: 'Mar - May, Sep - Nov', highlights: ['Shibuya', 'Senso-ji', 'Tsukiji'], description: 'Vibrant metropolis blending tradition and futurism.', rating: 4.9, verified: true, category: 'Modern' },
    { id: 'newyork', name: 'New York, USA', lat: 40.7128, lng: -74.006, country: 'USA', bestTime: 'Apr - Jun, Sep - Nov', highlights: ['Statue of Liberty', 'Central Park', 'Broadway'], description: 'Bustling city with world-class museums, parks, and cuisine.', rating: 4.7, verified: true, category: 'Urban' },
    { id: 'bali', name: 'Bali, Indonesia', lat: -8.3405, lng: 115.092, country: 'Indonesia', bestTime: 'Apr - Oct', highlights: ['Beaches', 'Ubud', 'Temples'], description: 'Tropical island famous for beaches, culture, and rice terraces.', rating: 4.8, verified: true, category: 'Tropical' },
    { id: 'barcelona', name: 'Barcelona, Spain', lat: 41.3851, lng: 2.1734, country: 'Spain', bestTime: 'May - Jun, Sep - Oct', highlights: ['Sagrada Família', 'Park Güell', 'La Rambla'], description: 'Coastal city known for Gaudí architecture and lively food scene.', rating: 4.8, verified: true, category: 'Beach & Culture' },
    { id: 'dubai', name: 'Dubai, UAE', lat: 25.2048, lng: 55.2708, country: 'UAE', bestTime: 'Nov - Mar', highlights: ['Burj Khalifa', 'Desert Safaris', 'Palm Jumeirah'], description: 'Modern city with luxury shopping, architecture and desert experiences.', rating: 4.6, verified: true, category: 'Luxury' },
    { id: 'london', name: 'London, UK', lat: 51.5074, lng: -0.1278, country: 'United Kingdom', bestTime: 'Apr - Jun, Sep - Oct', highlights: ['British Museum', 'Tower of London', 'West End'], description: 'Historic capital with museums, royal palaces, and vibrant theatre.', rating: 4.9, verified: true, category: 'Historical' },
    { id: 'rome', name: 'Rome, Italy', lat: 41.9028, lng: 12.4964, country: 'Italy', bestTime: 'Apr - Jun, Sep - Oct', highlights: ['Colosseum', 'Vatican', 'Roman Forum'], description: 'Ancient city rich in history, art and cuisine.', rating: 4.9, verified: true, category: 'Historical' },
    { id: 'sydney', name: 'Sydney, Australia', lat: -33.8688, lng: 151.2093, country: 'Australia', bestTime: 'Sep - Nov, Mar - May', highlights: ['Opera House', 'Harbour Bridge', 'Bondi Beach'], description: 'Harbour city with iconic skyline and coastal lifestyle.', rating: 4.8, verified: true, category: 'Coastal' },
    { id: 'capetown', name: 'Cape Town, South Africa', lat: -33.9249, lng: 18.4241, country: 'South Africa', bestTime: 'Nov - Mar', highlights: ['Table Mountain', 'V&A Waterfront', 'Robben Island'], description: 'Coastal city with dramatic landscapes and wine regions.', rating: 4.7, verified: true, category: 'Coastal' }
];
export function useTouristPlaces() {
    const places = useMemo(() => TOURIST_PLACES, []);
    const isTouristPlace = (lat, lng, radiusKm = 30) => {
        const found = places.find(p => {
            const distance = calculateDistance(lat, lng, p.lat, p.lng);
            return distance <= radiusKm;
        });
        return found || null;
    };
    const getTouristPlaceById = (id) => {
        return places.find(p => p.id === id);
    };
    const getNearbyPlaces = (lat, lng, radiusKm = 50) => {
        return places
            .map(p => ({
            place: p,
            distance: calculateDistance(lat, lng, p.lat, p.lng)
        }))
            .filter(item => item.distance <= radiusKm)
            .sort((a, b) => a.distance - b.distance)
            .map(item => item.place);
    };
    return {
        places,
        isTouristPlace,
        getTouristPlaceById,
        getNearbyPlaces
    };
}
// Haversine formula to calculate distance between two coordinates
function calculateDistance(lat1, lng1, lat2, lng2) {
    const R = 6371; // Earth's radius in km
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLng = (lng2 - lng1) * Math.PI / 180;
    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
            Math.sin(dLng / 2) * Math.sin(dLng / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
}
