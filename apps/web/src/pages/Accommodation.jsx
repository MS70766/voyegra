import { useState, useEffect } from 'react';
import { Star, MapPin, ChevronLeft, ChevronRight, ArrowLeft, CheckCircle, Calendar, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { HotelBookingPayment } from '@/components/HotelBookingPayment';
import { StripePaymentConfig } from '@/components/StripePaymentConfig';
import { useAuth } from '@/hooks/use-auth';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { formatPrice } from '@/lib/currency';
import { touristPlaces } from '@/lib/tourist-places';
import { addBooking } from '@/lib/demo-storage';
import { coreApi, formatInr } from '@/lib/apiClient';
import tokyoImage from '@/assets/destinations/tokyo.webp';
import romeImage from '@/assets/destinations/rome.webp';
import athensImage from '@/assets/destinations/athens.webp';
const fallbackHotelImage = tokyoImage;
const destinationHotelImages = { tokyo: tokyoImage, rome: romeImage, athens: athensImage };
const baseHotels = [
    {
        id: 1,
        name: 'Azure Paradise Resort',
        location: 'Santorini, Greece',
        rating: 4.9,
        reviews: 2847,
        price: 450,
        images: [
            'https://images.unsplash.com/photo-1566073771259-6a8506099945?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
            'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
            'https://images.unsplash.com/photo-1584132967334-10e028bd69f7?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80'
        ],
        amenities: ['Pool', 'WiFi', 'Restaurant', 'Spa'],
        description: 'Luxury resort overlooking the caldera with infinity pools and world-class dining.',
        reviews_text: [
            '"Absolutely stunning views and impeccable service. The infinity pool is breathtaking!"',
            '"Perfect honeymoon destination. Staff went above and beyond our expectations."',
            '"Best hotel experience in Santorini. The sunset views are unmatched."'
        ]
    },
    {
        id: 2,
        name: 'Alpine Grand Hotel',
        location: 'Swiss Alps, Switzerland',
        rating: 4.8,
        reviews: 1923,
        price: 380,
        images: [
            'https://images.unsplash.com/photo-1578662996442-48f60103fc96?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
            'https://images.unsplash.com/photo-1571896349842-33c89424de2d?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
            'https://images.unsplash.com/photo-1571896349842-33c89424de2d?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80'
        ],
        amenities: ['Ski Access', 'WiFi', 'Restaurant', 'Wellness Center'],
        description: 'Traditional Alpine elegance with modern amenities and direct ski slope access.',
        reviews_text: [
            '"Perfect location for skiing enthusiasts. The wellness center is amazing!"',
            '"Authentic Swiss hospitality with modern comfort. Highly recommended."',
            '"Beautiful mountain views and excellent food. A true Alpine experience."'
        ]
    },
    {
        id: 3,
        name: 'Overwater Villa Paradise',
        location: 'Maldives',
        rating: 5.0,
        reviews: 1456,
        price: 850,
        images: [
            'https://images.unsplash.com/photo-1540979388789-6cee28a1cdc9?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
            'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
            'https://images.unsplash.com/photo-1571896349842-33c89424de2d?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80'
        ],
        amenities: ['Private Beach', 'WiFi', 'Water Sports', 'Spa'],
        description: 'Exclusive overwater villas with private beaches and crystal-clear lagoon access.',
        reviews_text: [
            '"Pure luxury and privacy. The overwater villa exceeded all expectations!"',
            '"Paradise on earth. The water is crystal clear and the service is flawless."',
            '"Most romantic getaway ever. Perfect for special occasions."'
        ]
    }
];
const hotels = [
    ...baseHotels,
    ...touristPlaces.map((place, index) => {
        const referenceHotel = baseHotels[index % baseHotels.length];
        return {
            id: 100 + index,
            name: `${place.name.split(',')[0]} Signature Hotel`,
            location: place.name,
            rating: Math.min(4.9, 4.5 + (index % 5) * 0.1),
            reviews: 620 + index * 143,
            price: 160 + index * 18,
            images: [destinationHotelImages[place.id] || referenceHotel.images[0], ...referenceHotel.images.slice(1)],
            amenities: referenceHotel.amenities,
            description: `A highly rated stay near ${place.highlights.slice(0, 2).join(' and ')}, with convenient access to the best of ${place.name}.`,
            reviews_text: referenceHotel.reviews_text
        };
    })
];
function mapMongoHotel(h, idx) {
    const ref = baseHotels[idx % baseHotels.length];
    const perNightInr = Number(h.pricePerNightInr || 3800);
    const priceUsd = Math.round((perNightInr / 82) * 100) / 100;
    const cityLabel = h.city || 'Udaipur';
    return {
        id: h.externalId || h._id || idx + 1,
        name: h.name || `${cityLabel} Heritage Hotel`,
        location: `${cityLabel}, India`,
        rating: Number(h.reviewRating || h.starRating || 4.7),
        reviews: Number(h.reviewCount || 540 + idx * 37),
        price: priceUsd,
        pricePerNightInr: perNightInr,
        images: Array.isArray(h.images) && h.images.length > 0 ? h.images : ref.images,
        amenities: Array.isArray(h.amenities) && h.amenities.length > 0 ? h.amenities : ref.amenities,
        description: h.description || `Verified ${h.starRating || 4}-star property in ${h.area || cityLabel}, India.`,
        reviews_text: ref.reviews_text
    };
}

const HOTEL_CACHE_TTL_MS = 24 * 60 * 60 * 1000;

function sanitizeCachedHotels(list) {
    if (!Array.isArray(list)) return null;
    const cleaned = list
        .filter((h) => h && typeof h === 'object' && typeof h.name === 'string' && h.name.trim())
        .map((h) => ({
            ...h,
            location: typeof h.location === 'string' && h.location.trim() ? h.location : 'India',
            rating: Number.isFinite(Number(h.rating)) ? Number(h.rating) : 4.5,
            reviews: Number.isFinite(Number(h.reviews)) ? Number(h.reviews) : 0,
            price: Number.isFinite(Number(h.price)) ? Number(h.price) : 50,
            images: Array.isArray(h.images) && h.images.length > 0 ? h.images.filter(Boolean) : [fallbackHotelImage],
            amenities: Array.isArray(h.amenities) ? h.amenities.filter(Boolean) : [],
            reviews_text: Array.isArray(h.reviews_text) ? h.reviews_text.filter(Boolean) : []
        }));
    return cleaned.length > 0 ? cleaned : null;
}

function readSessionCache(key) {
    try {
        const raw = localStorage.getItem(key);
        if (!raw) return null;
        const parsed = JSON.parse(raw);
        let data = parsed;
        if (parsed && typeof parsed === 'object' && !Array.isArray(parsed) && 'ts' in parsed && 'data' in parsed) {
            if (Date.now() - Number(parsed.ts) > HOTEL_CACHE_TTL_MS) {
                localStorage.removeItem(key);
                return null;
            }
            data = parsed.data;
        }
        if (key.startsWith('voyegra_hotels_cache_')) {
            return sanitizeCachedHotels(data);
        }
        return Array.isArray(data) ? data.filter((v) => typeof v === 'string' && v.trim()) : data;
    } catch {
        return null;
    }
}

function writeSessionCache(key, value) {
    try {
        localStorage.setItem(key, JSON.stringify({ ts: Date.now(), data: value }));
    } catch {}
}

function getFallbackHotels(query) {
    if (!query) return hotels;
    const q = query.toLowerCase();
    return hotels.filter((h) => h.location.toLowerCase().includes(q));
}

export default function Accommodation() {
    const [searchParams, setSearchParams] = useSearchParams();
    const destinationQuery = searchParams.get('destination')?.trim() ?? '';
    const cacheKey = `voyegra_hotels_cache_${destinationQuery.toLowerCase() || 'all'}`;
    const initialCached = readSessionCache(cacheKey);
    const initialFallback = getFallbackHotels(destinationQuery);
    const initialHotels = Array.isArray(initialCached) && initialCached.length > 0 ? initialCached : initialFallback;
    const [destinationInput, setDestinationInput] = useState(destinationQuery);
    const [liveHotels, setLiveHotels] = useState(initialHotels);
    const [dbHotelCities, setDbHotelCities] = useState(() => readSessionCache('voyegra_hotel_cities') || []);
    const [isLoadingHotels, setIsLoadingHotels] = useState(initialHotels.length === 0);
    const [isRefreshingHotels, setIsRefreshingHotels] = useState(false);
    const [selectedHotel, setSelectedHotel] = useState(0);
    const [currentImageIndex, setCurrentImageIndex] = useState(0);
    const [bookingStep, setBookingStep] = useState('browse');
    const [stripeConfigured, setStripeConfigured] = useState(false);
    const [bookingDetails, setBookingDetails] = useState({
        checkInDate: '',
        checkOutDate: '',
        guests: 1
    });
    const { isAuthenticated } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        coreApi.get('/catalog/cities')
            .then((data) => {
                if (Array.isArray(data.hotelCities) && data.hotelCities.length > 0) {
                    setDbHotelCities(data.hotelCities);
                    writeSessionCache('voyegra_hotel_cities', data.hotelCities);
                }
            })
            .catch(() => {});
    }, []);

    useEffect(() => {
        let active = true;
        const cachedForQuery = readSessionCache(cacheKey);
        const hasCached = Array.isArray(cachedForQuery) && cachedForQuery.length > 0;
        const fallbackForQuery = getFallbackHotels(destinationQuery);
        if (hasCached) {
            setLiveHotels(cachedForQuery);
            setSelectedHotel((prev) => (prev < cachedForQuery.length ? prev : 0));
            setIsLoadingHotels(false);
            setIsRefreshingHotels(true);
        } else if (fallbackForQuery.length > 0) {
            setLiveHotels(fallbackForQuery);
            setSelectedHotel((prev) => (prev < fallbackForQuery.length ? prev : 0));
            setIsLoadingHotels(false);
            setIsRefreshingHotels(true);
        } else {
            setLiveHotels([]);
            setIsLoadingHotels(true);
            setIsRefreshingHotels(false);
        }

        const params = new URLSearchParams({ limit: '50' });
        if (destinationQuery) {
            const cleanCity = destinationQuery.split(',')[0].trim();
            params.set('city', cleanCity);
        }
        coreApi.get(`/catalog/hotels?${params.toString()}`)
            .then((res) => {
                if (!active) return;
                const mapped = Array.isArray(res.hotels) ? res.hotels.map(mapMongoHotel) : [];
                if (mapped.length > 0) {
                    setLiveHotels(mapped);
                    if (!hasCached) {
                        setSelectedHotel(0);
                        setCurrentImageIndex(0);
                    } else {
                        setSelectedHotel((prev) => (prev < mapped.length ? prev : 0));
                    }
                    writeSessionCache(cacheKey, mapped);
                } else {
                    setLiveHotels(fallbackForQuery);
                    setSelectedHotel(0);
                    setCurrentImageIndex(0);
                }
                setIsRefreshingHotels(false);
            })
            .catch(() => {
                if (!active) return;
                if (!Array.isArray(cachedForQuery) || cachedForQuery.length === 0) {
                    const fallbackFiltered = destinationQuery
                        ? hotels.filter((h) => h.location.toLowerCase().includes(destinationQuery.toLowerCase()))
                        : hotels;
                    setLiveHotels(fallbackFiltered);
                }
            })
            .finally(() => {
                if (active) { setIsLoadingHotels(false); setIsRefreshingHotels(false); }
            });
        return () => { active = false; };
    }, [destinationQuery, cacheKey]);

    const visibleHotels = liveHotels;
    const popularDestinationNames = dbHotelCities.length > 0
        ? dbHotelCities.slice(0, 8)
        : touristPlaces.slice(0, 6).map((place) => place.name);
    useEffect(() => {
        setDestinationInput(destinationQuery);
        setSelectedHotel(0);
        setCurrentImageIndex(0);
        setBookingStep('browse');
    }, [destinationQuery]);
    const chooseDestination = (destination) => {
        setDestinationInput(destination);
        setSearchParams({ destination });
    };
    const handleDestinationSearch = (event) => {
        event.preventDefault();
        const destination = destinationInput.trim();
        if (destination) {
            chooseDestination(destination);
        }
        else {
            setSearchParams({});
        }
    };
    const calculateNights = () => {
        if (!bookingDetails.checkInDate || !bookingDetails.checkOutDate)
            return 1;
        const checkIn = new Date(bookingDetails.checkInDate);
        const checkOut = new Date(bookingDetails.checkOutDate);
        const nights = Math.ceil((checkOut.getTime() - checkIn.getTime()) / (1000 * 60 * 60 * 24));
        return Math.max(nights, 1);
    };
    const nextImage = () => {
        if (!visibleHotels[selectedHotel]?.images?.length) return; setCurrentImageIndex((prev) => (prev + 1) % visibleHotels[selectedHotel].images.length);
    };
    const prevImage = () => {
        if (!visibleHotels[selectedHotel]?.images?.length) return; setCurrentImageIndex((prev) => (prev - 1 + visibleHotels[selectedHotel].images.length) % visibleHotels[selectedHotel].images.length);
    };
    useEffect(() => {
        setCurrentImageIndex(0);
    }, [selectedHotel]);
    const renderStars = (rating) => {
        return Array.from({ length: 5 }, (_, i) => (<Star key={i} className={`h-4 w-4 ${i < Math.floor(rating)
                ? 'text-yellow-400 fill-yellow-400'
                : 'text-gray-300'}`}/>));
    };
    if (!isLoadingHotels && !visibleHotels.length) {
        return (<div className="min-h-screen bg-background pt-24">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <Card className="max-w-2xl mx-auto text-center">
            <CardContent className="py-14">
              <MapPin className="h-14 w-14 text-muted-foreground mx-auto mb-5"/>
              <h1 className="font-haglos text-3xl font-bold mb-3">Choose a destination</h1>
              <p className="text-muted-foreground mb-7">We could not find accommodations for “{destinationQuery}”. Try a famous destination or browse popular places.</p>
              <div className="flex flex-wrap justify-center gap-3">
                {popularDestinationNames.slice(0, 4).map((destination) => (<Button key={destination} variant="outline" onClick={() => chooseDestination(destination)}>{destination}</Button>))}
              </div>
              <Button className="mt-7 bg-gradient-to-r from-sapphire to-emerald" onClick={() => setSearchParams({})}>Browse Popular Accommodations</Button>
            </CardContent>
          </Card>
        </div>
      </div>);
    }
    // Success view
    if (bookingStep === 'success') {
        return (<div className="min-h-screen bg-background py-20">
        <section className="relative py-24 overflow-hidden">
          <div className="absolute inset-0 parallax-bg opacity-40"/>
          <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
            <div className="text-center max-w-2xl mx-auto">
              <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-br from-emerald to-emerald-light mb-8">
                <CheckCircle className="h-10 w-10 text-white"/>
              </div>
              <h1 className="font-haglos text-3xl sm:text-4xl md:text-6xl font-bold mb-8 bg-gradient-to-r from-emerald to-emerald-light bg-clip-text text-transparent">
                BOOKING CONFIRMED
              </h1>
              <p className="text-xl text-muted-foreground leading-relaxed mb-8">
                Your hotel reservation has been confirmed! A confirmation email has been sent to your registered email address.
              </p>

              <Card className="max-w-xl mx-auto mb-8 border-emerald/20">
                <CardContent className="pt-6 space-y-4">
                  <div className="flex gap-4 pb-4 border-b border-emerald/20">
                    <img src={visibleHotels[selectedHotel].images[0]} alt={visibleHotels[selectedHotel].name} className="w-20 h-20 rounded-lg object-cover" onError={(event) => { event.currentTarget.onerror = null; event.currentTarget.src = fallbackHotelImage; }}/>
                    <div className="text-left flex-1">
                      <p className="font-semibold text-lg">{visibleHotels[selectedHotel].name}</p>
                      <p className="text-sm text-muted-foreground flex items-center gap-1 mb-2">
                        <MapPin className="h-4 w-4"/>
                        {visibleHotels[selectedHotel].location}
                      </p>
                      <Badge className="bg-emerald/10 text-emerald border-emerald/20">Reservation Confirmed</Badge>
                    </div>
                  </div>

                  <div className="pt-4 border-t space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Check-in:</span>
                      <span className="font-medium">{bookingDetails.checkInDate}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Check-out:</span>
                      <span className="font-medium">{bookingDetails.checkOutDate}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Duration:</span>
                      <span className="font-medium">{calculateNights()} nights</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <div className="flex gap-4 justify-center">
                <Button className="bg-gradient-to-r from-emerald to-emerald-dark hover:opacity-90" onClick={() => navigate('/')}>
                  Back to Home
                </Button>
                <Button variant="outline" onClick={() => {
                setBookingStep('browse');
                setStripeConfigured(false);
            }}>
                  Book Another Hotel
                </Button>
              </div>
            </div>
          </div>
        </section>
      </div>);
    }
    // Payment view
    if (bookingStep === 'payment') {
        return (<div className="min-h-screen bg-background pt-24">
        <section className="relative py-24 overflow-hidden">
          <div className="absolute inset-0 parallax-bg opacity-40"/>
          <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
            <button onClick={() => {
                setBookingStep('booking');
            }} className="inline-flex items-center gap-2 text-sapphire hover:text-sapphire-dark mb-8 transition-colors">
              <ArrowLeft className="h-4 w-4"/>
              Back to Booking
            </button>

            <div className="text-center max-w-4xl mx-auto mb-12">
              <div className="inline-flex items-center gap-2 glass rounded-full px-6 py-3 mb-8 border border-sapphire/30">
                <Calendar className="h-5 w-5 text-sapphire"/>
                <span className="text-sm font-medium bg-gradient-to-r from-sapphire-light to-emerald-light bg-clip-text text-transparent">
                  Complete Your Reservation
                </span>
              </div>
              <h1 className="font-haglos text-3xl sm:text-4xl md:text-6xl font-bold mb-8 bg-gradient-to-r from-sapphire-light to-emerald-light bg-clip-text text-transparent">
                SECURE PAYMENT
              </h1>
              <p className="text-xl text-muted-foreground leading-relaxed">
                Complete your reservation by providing payment information below
              </p>
            </div>

            {visibleHotels[selectedHotel] && (<div className="max-w-2xl mx-auto">
                <Card>
                  <CardHeader className="bg-gradient-to-br from-emerald/5 to-emerald/2">
                    <CardTitle className="font-haglos text-2xl">Hotel Reservation Summary · MockGateway Checkout</CardTitle>
                  </CardHeader>
                  <CardContent className="pt-6 space-y-6">
                    <div className="p-4 bg-muted/50 rounded-lg space-y-2">
                      <p className="font-semibold text-lg">{visibleHotels[selectedHotel].name}</p>
                      <p className="text-sm text-muted-foreground">{visibleHotels[selectedHotel].location}</p>
                      <p className="text-sm">Check-in: <strong>{bookingDetails.checkInDate}</strong> · Check-out: <strong>{bookingDetails.checkOutDate}</strong> ({calculateNights()} night{calculateNights() > 1 ? 's' : ''}, {Math.max(1, Number(bookingDetails.guests) || 1)} guest{(Number(bookingDetails.guests) || 1) > 1 ? 's' : ''})</p>
                      <p className="text-2xl font-bold text-emerald pt-2">
                        {formatInr((visibleHotels[selectedHotel].pricePerNightInr || Math.round(visibleHotels[selectedHotel].price * 82)) * calculateNights() * Math.max(1, Number(bookingDetails.guests) || 1))}
                      </p>
                    </div>
                    <div className="flex gap-4">
                      <Button className="flex-1 bg-gradient-to-r from-emerald to-emerald-dark hover:opacity-90 py-6" onClick={async () => {
                        if (!isAuthenticated) {
                          navigate('/signin', { state: { from: '/accommodation' } });
                          return;
                        }
                        try {
                          const h = visibleHotels[selectedHotel];
                          const guestCount = Math.max(1, Number(bookingDetails.guests) || 1);
                          const amountInr = (h.pricePerNightInr || Math.round(h.price * 82)) * calculateNights() * guestCount;
                          const s = await coreApi.post('/checkout/create-session', {
                            bookingType: 'HOTEL',
                            referenceId: `${h.name} (${h.location.split(',')[0]})`,
                            itemName: `${h.name} - ${h.location} (${calculateNights()} nights, ${guestCount} guest${guestCount > 1 ? 's' : ''})`,
                            amountInr
                          });
                          localStorage.setItem('voyegra_last_booking_id', s.bookingId);
                          window.location.href = s.checkoutUrl;
                        } catch (err) {
                          alert(err?.message || 'Unable to start MockGateway checkout. Please ensure you are signed in.');
                        }
                      }}>
                        Pay via MockGateway
                      </Button>
                      <Button variant="outline" onClick={() => setBookingStep('browse')}>
                        Cancel
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </div>)}
          </div>
        </section>
      </div>);
    }
    // Booking details view
    if (bookingStep === 'booking') {
        return (<div className="min-h-screen bg-background pt-24">
        <section className="relative py-24 overflow-hidden">
          <div className="absolute inset-0 parallax-bg opacity-40"/>
          <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
            <button onClick={() => setBookingStep('browse')} className="inline-flex items-center gap-2 text-sapphire hover:text-sapphire-dark mb-8 transition-colors">
              <ArrowLeft className="h-4 w-4"/>
              Back to Hotels
            </button>

            <div className="max-w-2xl mx-auto">
              <Card>
                <CardHeader className="bg-gradient-to-br from-sapphire/5 to-sapphire/2">
                  <CardTitle className="font-haglos text-3xl">Complete Your Booking</CardTitle>
                </CardHeader>
                <CardContent className="pt-8">
                  <form onSubmit={(e) => {
                e.preventDefault();
                if (bookingDetails.checkInDate && bookingDetails.checkOutDate) {
                    setBookingStep('payment');
                }
            }} className="space-y-6">
                    <div>
                      <Label htmlFor="checkin">Check-in Date *</Label>
                      <Input id="checkin" type="date" value={bookingDetails.checkInDate} onChange={(e) => setBookingDetails(prev => ({ ...prev, checkInDate: e.target.value }))} required/>
                    </div>

                    <div>
                      <Label htmlFor="checkout">Check-out Date *</Label>
                      <Input id="checkout" type="date" value={bookingDetails.checkOutDate} onChange={(e) => setBookingDetails(prev => ({ ...prev, checkOutDate: e.target.value }))} required/>
                    </div>

                    <div>
                      <Label htmlFor="guests">Number of Guests *</Label>
                      <Input id="guests" type="number" min="1" max="10" value={bookingDetails.guests} onChange={(e) => setBookingDetails(prev => ({ ...prev, guests: Math.max(1, Math.min(10, parseInt(e.target.value, 10) || 1)) }))} required/>
                    </div>

                    {bookingDetails.checkInDate && bookingDetails.checkOutDate && (() => {
                      const guestCount = Math.max(1, Number(bookingDetails.guests) || 1);
                      const perNightInr = visibleHotels[selectedHotel].pricePerNightInr || Math.round(visibleHotels[selectedHotel].price * 82);
                      const totalInr = perNightInr * calculateNights() * guestCount;
                      return (<div className="bg-emerald/10 border border-emerald/20 rounded-lg p-4">
                        <p className="text-sm text-muted-foreground mb-2">Estimated Cost:</p>
                        <p className="text-2xl font-bold text-emerald">
                          {formatInr(totalInr)}
                        </p>
                        <p className="text-xs text-muted-foreground mt-2">
                          {calculateNights()} night{calculateNights() > 1 ? 's' : ''} × {guestCount} guest{guestCount > 1 ? 's' : ''} × {formatInr(perNightInr)}/night/guest
                        </p>
                      </div>);
                    })()}

                    <div className="flex gap-4 pt-4">
                      <Button type="submit" className="flex-1 bg-gradient-to-r from-emerald to-emerald-dark hover:opacity-90 py-6">
                        Proceed to Payment
                      </Button>
                      <Button variant="outline" className="flex-1" onClick={() => setBookingStep('browse')}>
                        Cancel
                      </Button>
                    </div>
                  </form>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>
      </div>);
    }
    return (<div className="min-h-screen parallax-bg pt-24">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Header */}
        <div className="text-center mb-10">
          <h1 className="font-haglos text-3xl sm:text-5xl md:text-7xl font-bold mb-6 bg-gradient-to-r from-sapphire-light to-emerald-light bg-clip-text text-transparent">
            ACCOMMODATION
          </h1>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
            {destinationQuery ? `Top-rated stays in ${destinationQuery}` : 'Choose a destination or browse popular stays visited by Voyagera travelers.'}
          </p>
        </div>

        <Card className="mb-10 border-sapphire/20">
          <CardContent className="p-5 space-y-4">
            <form onSubmit={handleDestinationSearch} className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground"/>
                <Input value={destinationInput} onChange={(event) => setDestinationInput(event.target.value)} placeholder="Choose a destination, e.g. Paris or Tokyo" className="pl-10" aria-label="Search accommodations by destination"/>
              </div>
              <Button type="submit" className="bg-gradient-to-r from-sapphire to-emerald">Find Accommodations</Button>
              {destinationQuery && <Button type="button" variant="outline" onClick={() => setSearchParams({})}>Show Popular</Button>}
            </form>
            <div>
              <p className="text-sm font-medium mb-2">Popular destinations</p>
              <div className="flex flex-wrap gap-2">
                {popularDestinationNames.map((destination) => (<Button key={destination} type="button" variant={destinationQuery.toLowerCase() === destination.toLowerCase() ? 'default' : 'outline'} size="sm" onClick={() => chooseDestination(destination)}>{destination}</Button>))}
              </div>
            </div>
          </CardContent>
        </Card>

        {isLoadingHotels ? (
          <Card className="glass border border-sapphire/20">
            <CardContent className="py-16 flex flex-col items-center justify-center gap-3 text-center">
              <div className="h-8 w-8 rounded-full border-2 border-sapphire/30 border-t-emerald animate-spin" />
              <p className="text-sm text-muted-foreground">
                Loading stays{destinationQuery ? ` in ${destinationQuery}` : ''}...
              </p>
            </CardContent>
          </Card>
        ) : (
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Hotel List */}
          <div className="lg:col-span-1 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-6">
              <h2 className="font-haglos text-2xl font-bold text-foreground">
                TOP RATED HOTELS
              </h2>
              {isRefreshingHotels && (
                <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                  <span className="h-2.5 w-2.5 rounded-full border border-sapphire/40 border-t-emerald animate-spin" />
                  Updating…
                </span>
              )}
            </div>
            {visibleHotels.map((hotel, index) => (<Card key={hotel.id} className={`cursor-pointer transition-all duration-300 border-0 ${selectedHotel === index
                ? 'bg-gradient-to-r from-sapphire/20 to-emerald/20 border-2 border-sapphire/40'
                : 'glass hover:bg-sapphire/5'}`} onClick={() => setSelectedHotel(index)}>
                <CardContent className="p-6">
                  <div className="flex items-start gap-4">
                    <img src={(hotel.images && hotel.images[0]) || fallbackHotelImage} alt={hotel.name} className="w-20 h-20 object-cover rounded-xl" onError={(event) => { event.currentTarget.onerror = null; event.currentTarget.src = fallbackHotelImage; }}/>
                    <div className="flex-1">
                      <h3 className="font-semibold text-foreground mb-1">
                        {hotel.name}
                      </h3>
                      <div className="flex items-center gap-1 mb-2">
                        <MapPin className="h-3 w-3 text-muted-foreground"/>
                        <span className="text-sm text-muted-foreground">
                          {hotel.location}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 mb-2">
                        {renderStars(hotel.rating)}
                        <span className="text-sm font-medium">{hotel.rating}</span>
                        <span className="text-xs text-muted-foreground">
                          ({hotel.reviews} reviews)
                        </span>
                      </div>
                      <div className="text-lg font-bold text-sapphire">
                        {formatPrice(hotel.price, hotel.location)}/night
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>))}
          </div>

          {/* Hotel Details */}
          <div className="lg:col-span-2">
            <Card className="glass border-0 overflow-hidden">
              <div className="relative h-96">
                {/* Image Slideshow */}
                <img src={(((visibleHotels[selectedHotel] ?? visibleHotels[0]) ?? visibleHotels[0])?.images?.[currentImageIndex] || fallbackHotelImage)} alt={(visibleHotels[selectedHotel] ?? visibleHotels[0]).name} className="w-full h-full object-cover" onError={(event) => { event.currentTarget.onerror = null; event.currentTarget.src = fallbackHotelImage; }}/>
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent"/>
                
                {/* Navigation Arrows */}
                <Button variant="ghost" size="icon" onClick={prevImage} className="absolute left-4 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full glass text-white hover:bg-white/20">
                  <ChevronLeft className="h-6 w-6"/>
                </Button>
                <Button variant="ghost" size="icon" onClick={nextImage} className="absolute right-4 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full glass text-white hover:bg-white/20">
                  <ChevronRight className="h-6 w-6"/>
                </Button>

                {/* Image Indicators */}
                <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
                  {(((visibleHotels[selectedHotel] ?? visibleHotels[0]) ?? visibleHotels[0])?.images || [fallbackHotelImage]).map((_, index) => (<button key={index} onClick={() => setCurrentImageIndex(index)} className={`w-3 h-3 rounded-full transition-all ${index === currentImageIndex
                ? 'bg-white'
                : 'bg-white/50'}`}/>))}
                </div>

                {/* Hotel Title Overlay */}
                <div className="absolute bottom-6 left-6 text-white">
                  <h2 className="font-haglos text-3xl font-bold mb-2">
                    {(visibleHotels[selectedHotel] ?? visibleHotels[0]).name}
                  </h2>
                  <div className="flex items-center gap-2">
                    <MapPin className="h-4 w-4"/>
                    <span>{(visibleHotels[selectedHotel] ?? visibleHotels[0]).location}</span>
                  </div>
                </div>
              </div>

              <CardContent className="p-8">
                {/* Hotel Info */}
                <div className="grid md:grid-cols-2 gap-8 mb-8">
                  <div>
                    <h3 className="font-semibold text-lg mb-4">About This Hotel</h3>
                    <p className="text-muted-foreground leading-relaxed mb-6">
                      {(visibleHotels[selectedHotel] ?? visibleHotels[0]).description}
                    </p>
                    
                    <div className="flex items-center gap-2 mb-4">
                      {renderStars((visibleHotels[selectedHotel] ?? visibleHotels[0]).rating)}
                      <span className="font-semibold">{(visibleHotels[selectedHotel] ?? visibleHotels[0]).rating}</span>
                      <span className="text-muted-foreground">
                        ({(visibleHotels[selectedHotel] ?? visibleHotels[0]).reviews} reviews)
                      </span>
                    </div>

                    <div className="text-3xl font-bold text-sapphire mb-6">
                      {formatPrice((visibleHotels[selectedHotel] ?? visibleHotels[0]).price, (visibleHotels[selectedHotel] ?? visibleHotels[0]).location)}
                      <span className="text-lg font-normal text-muted-foreground">/night</span>
                    </div>

                    <Button className="w-full bg-gradient-to-r from-sapphire to-emerald hover:from-sapphire-dark hover:to-emerald-dark text-white rounded-xl py-3" onClick={() => {
            if (!isAuthenticated) {
                navigate('/signin');
            }
            else {
                setBookingStep('booking');
            }
        }}>
                      Book Now
                    </Button>
                  </div>

                  <div>
                    <h3 className="font-semibold text-lg mb-4">Amenities</h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
                      {(((visibleHotels[selectedHotel] ?? visibleHotels[0]) ?? visibleHotels[0])?.amenities || []).map((amenity, index) => (<div key={index} className="flex items-center gap-2">
                          <div className="w-2 h-2 bg-emerald rounded-full"/>
                          <span className="text-sm">{amenity}</span>
                        </div>))}
                    </div>

                    <h3 className="font-semibold text-lg mb-4">Recent Reviews</h3>
                    <div className="space-y-4">
                      {(((visibleHotels[selectedHotel] ?? visibleHotels[0]) ?? visibleHotels[0])?.reviews_text || []).map((review, index) => (<div key={index} className="glass rounded-lg p-4 border border-sapphire/20">
                          <p className="text-sm text-muted-foreground italic">
                            {review}
                          </p>
                        </div>))}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
        )}
      </div>
    </div>);
}
