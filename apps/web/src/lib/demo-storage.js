const SAVED_PLACES_KEY = 'voyagera_saved_places';
const BOOKINGS_KEY = 'voyagera_bookings';
function readJson(key, fallback) {
    if (typeof window === 'undefined')
        return fallback;
    try {
        const value = window.localStorage.getItem(key);
        return value ? JSON.parse(value) : fallback;
    }
    catch {
        return fallback;
    }
}
function writeJson(key, value) {
    if (typeof window !== 'undefined') {
        window.localStorage.setItem(key, JSON.stringify(value));
        window.dispatchEvent(new CustomEvent(`voyagera:${key}:updated`));
    }
}
export function getSavedPlaces() {
    return readJson(SAVED_PLACES_KEY, []);
}
export function savePlace(place) {
    const savedPlaces = getSavedPlaces();
    const existing = savedPlaces.find((savedPlace) => savedPlace.placeId === place.placeId);
    if (existing)
        return { place: existing, created: false };
    const newPlace = {
        ...place,
        id: `${place.placeId}-${Date.now()}`,
        savedAt: new Date().toISOString()
    };
    writeJson(SAVED_PLACES_KEY, [...savedPlaces, newPlace]);
    return { place: newPlace, created: true };
}
export function removeSavedPlace(id) {
    writeJson(SAVED_PLACES_KEY, getSavedPlaces().filter((place) => place.id !== id));
}
export function removeSavedPlaceByPlaceId(placeId) {
    writeJson(SAVED_PLACES_KEY, getSavedPlaces().filter((place) => place.placeId !== placeId));
}
export function getBookings() {
    return readJson(BOOKINGS_KEY, []);
}
export function addBooking(booking) {
    const newBooking = {
        ...booking,
        id: `booking-${Date.now()}`,
        createdAt: new Date().toISOString()
    };
    writeJson(BOOKINGS_KEY, [newBooking, ...getBookings()]);
    return newBooking;
}
export function removeBooking(id) {
    writeJson(BOOKINGS_KEY, getBookings().filter((booking) => booking.id !== id));
}
export function subscribeToStorage(key, callback) {
    if (typeof window === 'undefined')
        return () => undefined;
    const eventName = `voyagera:${key}:updated`;
    const handleUpdate = () => callback();
    window.addEventListener(eventName, handleUpdate);
    window.addEventListener('storage', handleUpdate);
    return () => {
        window.removeEventListener(eventName, handleUpdate);
        window.removeEventListener('storage', handleUpdate);
    };
}
