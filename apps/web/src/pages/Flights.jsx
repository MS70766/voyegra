import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Slider } from "@/components/ui/slider";
import { Plane, Star, Wifi, Utensils, Luggage, ChevronDown, ChevronUp, Crown, ArrowLeft, CheckCircle, Filter, ArrowUpDown, GitCompare, Heart } from "lucide-react";
import { StripePaymentConfig } from "@/components/StripePaymentConfig";
import { useAuth } from "@/hooks/use-auth";
import { useNavigate } from "react-router-dom";
import { formatPrice, formatINR } from "@/lib/currency";
import { coreApi } from "@/lib/apiClient";
// Flight comparison catalog
const flightData = [
    {
        id: "1",
        airline: "Emirates",
        logo: "/placeholder.svg",
        departure: "New York (JFK)",
        arrival: "Tokyo (NRT)",
        departureTime: "10:30 AM",
        arrivalTime: "2:45 PM+1",
        duration: "14h 15m",
        price: 1250,
        originalPrice: 1450,
        stops: 1,
        stopLocations: ["Dubai (DXB)"],
        aircraft: "Boeing 777-300ER",
        rating: 4.8,
        reviews: 2341,
        amenities: ["wifi", "entertainment", "meals", "priority"],
        baggage: {
            cabin: "7kg",
            checked: "30kg"
        },
        classes: {
            economy: 1250,
            business: 4500,
            first: 8900
        },
        carbonEmission: 2.4
    },
    {
        id: "2",
        airline: "ANA",
        logo: "/placeholder.svg",
        departure: "New York (JFK)",
        arrival: "Tokyo (NRT)",
        departureTime: "1:15 PM",
        arrivalTime: "4:30 PM+1",
        duration: "13h 15m",
        price: 1180,
        stops: 0,
        aircraft: "Boeing 787-9",
        rating: 4.9,
        reviews: 1876,
        amenities: ["wifi", "entertainment", "meals"],
        baggage: {
            cabin: "10kg",
            checked: "23kg"
        },
        classes: {
            economy: 1180,
            business: 5200
        },
        carbonEmission: 2.1
    },
    {
        id: "3",
        airline: "United Airlines",
        logo: "/placeholder.svg",
        departure: "New York (EWR)",
        arrival: "Tokyo (NRT)",
        departureTime: "11:20 AM",
        arrivalTime: "2:55 PM+1",
        duration: "13h 35m",
        price: 1320,
        stops: 0,
        aircraft: "Boeing 777-200ER",
        rating: 4.5,
        reviews: 3021,
        amenities: ["wifi", "entertainment"],
        baggage: {
            cabin: "9kg",
            checked: "23kg"
        },
        classes: {
            economy: 1320,
            business: 4800
        },
        carbonEmission: 2.3
    },
    {
        id: "4",
        airline: "JAL",
        logo: "/placeholder.svg",
        departure: "New York (JFK)",
        arrival: "Tokyo (HND)",
        departureTime: "6:45 PM",
        arrivalTime: "10:15 PM+1",
        duration: "13h 30m",
        price: 1420,
        stops: 0,
        aircraft: "Airbus A350-900",
        rating: 4.7,
        reviews: 1654,
        amenities: ["wifi", "entertainment", "meals", "premium"],
        baggage: {
            cabin: "10kg",
            checked: "23kg"
        },
        classes: {
            economy: 1420,
            business: 5800,
            first: 9500
        },
        carbonEmission: 2.0
    },
    {
        id: "5",
        airline: "Delta Airlines",
        logo: "/placeholder.svg",
        departure: "New York (JFK)",
        arrival: "Tokyo (NRT)",
        departureTime: "3:40 PM",
        arrivalTime: "6:25 PM+1",
        duration: "12h 45m",
        price: 980,
        stops: 1,
        stopLocations: ["Seattle (SEA)"],
        aircraft: "Airbus A330-900",
        rating: 4.4,
        reviews: 2789,
        amenities: ["wifi", "entertainment"],
        baggage: {
            cabin: "8kg",
            checked: "23kg"
        },
        classes: {
            economy: 980,
            business: 3900
        },
        carbonEmission: 2.2
    },
    {
        id: "6",
        airline: "Lufthansa",
        logo: "/placeholder.svg",
        departure: "New York (JFK)",
        arrival: "Tokyo (NRT)",
        departureTime: "8:00 AM",
        arrivalTime: "9:30 PM",
        duration: "15h 30m",
        price: 1100,
        stops: 1,
        stopLocations: ["Frankfurt (FRA)"],
        aircraft: "Boeing 777-300",
        rating: 4.6,
        reviews: 3156,
        amenities: ["wifi", "meals", "entertainment", "premium"],
        baggage: {
            cabin: "8kg",
            checked: "23kg"
        },
        classes: {
            economy: 1100,
            business: 4200,
            first: 7800
        },
        carbonEmission: 2.5
    },
    {
        id: "7",
        airline: "Singapore Airlines",
        logo: "/placeholder.svg",
        departure: "New York (JFK)",
        arrival: "Tokyo (NRT)",
        departureTime: "5:20 PM",
        arrivalTime: "6:50 AM+2",
        duration: "14h 30m",
        price: 1380,
        originalPrice: 1580,
        stops: 1,
        stopLocations: ["Singapore (SIN)"],
        aircraft: "Airbus A350-900",
        rating: 4.9,
        reviews: 2045,
        amenities: ["wifi", "meals", "entertainment", "premium", "priority"],
        baggage: {
            cabin: "7kg",
            checked: "30kg"
        },
        classes: {
            economy: 1380,
            business: 5500,
            first: 9200
        },
        carbonEmission: 2.2
    },
    {
        id: "8",
        airline: "China Eastern",
        logo: "/placeholder.svg",
        departure: "New York (JFK)",
        arrival: "Tokyo (NRT)",
        departureTime: "11:45 AM",
        arrivalTime: "1:15 PM+1",
        duration: "13h 30m",
        price: 1050,
        stops: 1,
        stopLocations: ["Shanghai (PVG)"],
        aircraft: "Boeing 777-200",
        rating: 4.2,
        reviews: 1823,
        amenities: ["wifi", "entertainment", "meals"],
        baggage: {
            cabin: "7kg",
            checked: "23kg"
        },
        classes: {
            economy: 1050,
            business: 3800
        },
        carbonEmission: 2.3
    },
    {
        id: "9",
        airline: "Cathay Pacific",
        logo: "/placeholder.svg",
        departure: "New York (JFK)",
        arrival: "Tokyo (NRT)",
        departureTime: "2:00 PM",
        arrivalTime: "4:45 PM+1",
        duration: "14h 45m",
        price: 1210,
        stops: 1,
        stopLocations: ["Hong Kong (HKG)"],
        aircraft: "Airbus A330-300",
        rating: 4.7,
        reviews: 2567,
        amenities: ["wifi", "meals", "entertainment", "premium"],
        baggage: {
            cabin: "7kg",
            checked: "30kg"
        },
        classes: {
            economy: 1210,
            business: 4900,
            first: 8500
        },
        carbonEmission: 2.4
    },
    {
        id: "10",
        airline: "Turkish Airlines",
        logo: "/placeholder.svg",
        departure: "New York (JFK)",
        arrival: "Tokyo (NRT)",
        departureTime: "9:30 PM",
        arrivalTime: "10:00 AM+2",
        duration: "15h 30m",
        price: 920,
        stops: 1,
        stopLocations: ["Istanbul (IST)"],
        aircraft: "Boeing 777-300ER",
        rating: 4.5,
        reviews: 2945,
        amenities: ["wifi", "entertainment", "meals"],
        baggage: {
            cabin: "8kg",
            checked: "23kg"
        },
        classes: {
            economy: 920,
            business: 3600
        },
        carbonEmission: 2.1
    }
];
const defaultRouteFlights = flightData.filter((flight) => flight.departure.includes('(JFK)') && flight.arrival.includes('(NRT)'));
function mapMongoFlight(f, idx) {
    const priceInr = Math.round(Number(f.pricePerPassengerInr || f.basePriceInr || 4500));
    const priceUsd = Math.round((priceInr / 82) * 100) / 100;
    const durHrs = Number(f.durationHours || 2.5);
    const wholeHrs = Math.floor(durHrs);
    const mins = Math.round((durHrs - wholeHrs) * 60);
    const stops = Number.isFinite(Number(f.stops)) ? Number(f.stops) : 0;
    return {
        id: String(f.flightNumber || f._id || idx + 1),
        airline: f.airline || "IndiGo",
        logo: "/placeholder.svg",
        departure: f.sourceCity || "Delhi",
        arrival: `${f.destinationCity || "Mumbai"}, India`,
        departureTime: f.departureTime || "09:30 AM",
        arrivalTime: f.arrivalTime || "11:45 AM",
        duration: `${wholeHrs}h ${mins}m`,
        price: priceUsd,
        priceInr,
        stops,
        stopLocations: stops > 0 ? ["Connecting Hub"] : [],
        aircraft: f.aircraft || "Airbus A320neo",
        rating: Number(f.rating || 4.6),
        reviews: Number(f.reviews || 1240),
        amenities: Array.isArray(f.amenities) && f.amenities.length ? f.amenities : ["wifi", "meals", "entertainment"],
        baggage: { cabin: "7kg", checked: "20kg" },
        classes: {
            economy: priceUsd,
            business: Math.round(priceUsd * 2.4 * 100) / 100,
            first: Math.round(priceUsd * 4.2 * 100) / 100
        },
        classesInr: {
            economy: priceInr,
            business: Math.round(priceInr * 2.4),
            first: Math.round(priceInr * 4.2)
        },
        carbonEmission: Number((durHrs * 0.14).toFixed(1))
    };
}

export default function Flights() {
    const [savedFlightIds, setSavedFlightIds] = useState(() => {
        try {
            const raw = localStorage.getItem('voyegra_saved_flights_v1');
            const parsed = raw ? JSON.parse(raw) : [];
            return Array.isArray(parsed) ? parsed.map(String) : [];
        } catch {
            return [];
        }
    });
    const [showSavedOnly, setShowSavedOnly] = useState(false);
    const [compareFlightIds, setCompareFlightIds] = useState([]);
    const [showCompareModal, setShowCompareModal] = useState(false);
    const [flightActionNotice, setFlightActionNotice] = useState('');

    const formatFlightAmount = (amountInr, fallbackUsd, arrival) => {
        if (amountInr != null && Number.isFinite(Number(amountInr))) {
            return new Intl.NumberFormat('en-IN', {
                style: 'currency',
                currency: 'INR',
                maximumFractionDigits: 0
            }).format(Math.round(Number(amountInr)));
        }
        return formatPrice(Number(fallbackUsd || 0), arrival);
    };

    const toggleSaveFlight = (flightId) => {
        const id = String(flightId);
        setSavedFlightIds((prev) => {
            const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
            try {
                localStorage.setItem('voyegra_saved_flights_v1', JSON.stringify(next));
            } catch {
                // Storage unavailable
            }
            return next;
        });
        setFlightActionNotice('');
    };

    const toggleCompareFlight = (flightId) => {
        const id = String(flightId);
        setCompareFlightIds((prev) => {
            if (prev.includes(id)) {
                setFlightActionNotice('');
                return prev.filter((x) => x !== id);
            }
            if (prev.length >= 3) {
                setFlightActionNotice('You can compare up to 3 flights at a time. Remove one first.');
                return prev;
            }
            setFlightActionNotice('');
            return [...prev, id];
        });
    };

    const [flights, setFlights] = useState([]);
    const [fromCity, setFromCity] = useState('');
    const [toCity, setToCity] = useState('');
    const [passengersCount, setPassengersCount] = useState('1');
    const [cityOptions, setCityOptions] = useState({ sources: [], destinations: [] });
    const [loadingFlights, setLoadingFlights] = useState(true);
    const [departureDate, setDepartureDate] = useState('');
    const [departureDateError, setDepartureDateError] = useState('');
    const [compareList, setCompareList] = useState([]);
    const [sortBy, setSortBy] = useState("price");
    const [filterOptions, setFilterOptions] = useState({
        priceRange: [0, 5000],
        stops: "any",
        airlines: [],
        departureTime: "any",
        duration: [0, 24]
    });

    const loadLiveFlights = async (fromVal = '', toVal = '', dateVal = '', paxVal = '1') => {
        setLoadingFlights(true);
        try {
            const params = new URLSearchParams({ limit: '50' });
            if (fromVal.trim()) params.set('from', fromVal.trim());
            if (toVal.trim()) params.set('to', toVal.trim());
            if (dateVal.trim()) params.set('date', dateVal.trim());
            if (paxVal) params.set('passengers', paxVal);
            const res = await coreApi.get(`/catalog/flights?${params.toString()}`);
            const mapped = Array.isArray(res.flights) ? res.flights.map(mapMongoFlight) : [];
            setFlights(mapped.length > 0 ? mapped : defaultRouteFlights);
        } catch {
            setFlights(defaultRouteFlights);
        } finally {
            setLoadingFlights(false);
        }
    };

    useEffect(() => {
        loadLiveFlights();
        coreApi.get('/catalog/cities')
            .then((data) => {
                setCityOptions({
                    sources: Array.isArray(data.flightSources) ? data.flightSources : [],
                    destinations: Array.isArray(data.flightDestinations) ? data.flightDestinations : []
                });
            })
            .catch(() => {});
    }, []);
    const [showFilters, setShowFilters] = useState(false);
    const [expandedFlight, setExpandedFlight] = useState(null);
    const [bookingStep, setBookingStep] = useState('browse');
    const [selectedFlight, setSelectedFlight] = useState(null);
    const [stripeConfigured, setStripeConfigured] = useState(false);
    const { isAuthenticated } = useAuth();
    const navigate = useNavigate();
    const sortFlights = (flights, sortBy) => {
        return [...flights].sort((a, b) => {
            switch (sortBy) {
                case "price":
                    return a.price - b.price;
                case "duration":
                    return parseFloat(a.duration) - parseFloat(b.duration);
                case "rating":
                    return b.rating - a.rating;
                case "departure":
                    return a.departureTime.localeCompare(b.departureTime);
                default:
                    return 0;
            }
        });
    };
    const filterFlights = (flights) => {
        return flights.filter(flight => {
            const priceMatch = flight.price >= filterOptions.priceRange[0] && flight.price <= filterOptions.priceRange[1];
            const stopsMatch = filterOptions.stops === "any" ||
                (filterOptions.stops === "direct" && flight.stops === 0) ||
                (filterOptions.stops === "1-stop" && flight.stops === 1) ||
                (filterOptions.stops === "2-plus" && flight.stops >= 2);
            const airlinesMatch = filterOptions.airlines.length === 0 || filterOptions.airlines.includes(flight.airline);
            const [hours, minutes] = flight.duration.match(/\d+/g).map(Number);
            const durationInHours = hours + minutes / 60;
            const durationMatch = durationInHours >= filterOptions.duration[0] && durationInHours <= filterOptions.duration[1];
            return priceMatch && stopsMatch && airlinesMatch && durationMatch;
        });
    };
    const handleFlightSearch = () => {
        setDepartureDateError('');
        loadLiveFlights(fromCity, toCity, departureDate, passengersCount);
    };
    const toggleCompare = (flightId) => {
        setCompareList(prev => prev.includes(flightId)
            ? prev.filter(id => id !== flightId)
            : prev.length < 3
                ? [...prev, flightId]
                : prev);
    };
    const getAmenityIcon = (amenity) => {
        switch (amenity) {
            case "wifi": return <Wifi className="h-4 w-4"/>;
            case "entertainment": return <div className="h-4 w-4 bg-current rounded"/>;
            case "meals": return <Utensils className="h-4 w-4"/>;
            case "priority": return <Star className="h-4 w-4"/>;
            case "premium": return <Crown className="h-4 w-4"/>;
            default: return null;
        }
    };
    const filteredAndSortedFlights = sortFlights(filterFlights(flights), sortBy);
    // Success view
    if (bookingStep === 'success') {
        return (<div className="min-h-screen bg-background py-20">
        <section className="relative py-24 overflow-hidden">
          <div className="absolute inset-0 parallax-bg opacity-40"/>
          <div className="container mx-auto px-6 lg:px-8 relative z-10">
            <div className="text-center max-w-2xl mx-auto">
              <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-br from-emerald to-emerald-light mb-8">
                <CheckCircle className="h-10 w-10 text-white"/>
              </div>
              <h1 className="font-haglos text-5xl md:text-6xl font-bold mb-8 bg-gradient-to-r from-emerald to-emerald-light bg-clip-text text-transparent">
                BOOKING CONFIRMED
              </h1>
              <p className="text-xl text-muted-foreground leading-relaxed mb-8">
                Your flight has been successfully booked! A confirmation email has been sent.
              </p>
              <div className="flex gap-4 justify-center">
                <Button className="bg-gradient-to-r from-emerald to-emerald-dark hover:opacity-90" onClick={() => navigate('/')}>
                  Back to Home
                </Button>
                <Button variant="outline" onClick={() => {
                setBookingStep('browse');
                setStripeConfigured(false);
            }}>
                  Book Another Flight
                </Button>
              </div>
            </div>
          </div>
        </section>
      </div>);
    }
    // Payment view
    if (bookingStep === 'payment' && selectedFlight) {
        return (<div className="min-h-screen bg-background pt-24">
        <section className="relative py-24 overflow-hidden">
          <div className="container mx-auto px-6 lg:px-8 relative z-10">
            <button onClick={() => setBookingStep('browse')} className="inline-flex items-center gap-2 text-sapphire hover:text-sapphire-dark mb-8 transition-colors">
              <ArrowLeft className="h-4 w-4"/>
              Back to Flights
            </button>
            <div className="max-w-2xl mx-auto mb-12">
              <h1 className="font-haglos text-4xl font-bold mb-4 bg-gradient-to-r from-sapphire-light to-emerald-light bg-clip-text text-transparent">
                FLIGHT PAYMENT
              </h1>
              <p className="text-muted-foreground">Complete your flight booking payment</p>
            </div>

            <div className="max-w-2xl mx-auto">
                <Card>
                  <CardHeader className="bg-gradient-to-br from-emerald/5 to-emerald/2">
                    <CardTitle>Flight Booking Summary · MockGateway Checkout</CardTitle>
                  </CardHeader>
                  <CardContent className="pt-6 space-y-6">
                    <div className="flex items-start justify-between p-4 bg-muted/50 rounded-lg">
                      <div>
                        <p className="font-semibold">{selectedFlight.airline} ({selectedFlight.id})</p>
                        <p className="text-sm text-muted-foreground">{selectedFlight.departure} → {selectedFlight.arrival}</p>
                        <p className="text-sm mt-2">{selectedFlight.departureTime} - {selectedFlight.arrivalTime} · {passengersCount} Passenger(s)</p>
                      </div>
                      <div className="text-right">
                        <p className="text-2xl font-bold text-emerald">{selectedFlight.priceInr != null ? formatINR(selectedFlight.priceInr * Number(passengersCount || 1)) : formatPrice(selectedFlight.price * Number(passengersCount || 1), selectedFlight.arrival)}</p>
                        <Button className="mt-4 bg-gradient-to-r from-emerald to-emerald-dark hover:opacity-90" onClick={async () => {
                          if (!isAuthenticated) {
                            navigate('/signin', { state: { from: '/flights' } });
                            return;
                          }
                          try {
                            const pax = Math.max(1, Number(passengersCount || 1));
                            const unitInr = selectedFlight.priceInr || Math.round(selectedFlight.price * 82);
                            const s = await coreApi.post('/checkout/create-session', {
                              bookingType: 'FLIGHT',
                              referenceId: `${selectedFlight.id}-${selectedFlight.departure}-to-${selectedFlight.arrival.split(',')[0]}`,
                              itemName: `${selectedFlight.airline} (${selectedFlight.departure} to ${selectedFlight.arrival.split(',')[0]}) x${pax}`,
                              amountInr: unitInr * pax
                            });
                            localStorage.setItem('voyegra_last_booking_id', s.bookingId);
                            window.location.href = s.checkoutUrl;
                          } catch (err) {
                            alert(err?.message || 'Unable to start MockGateway checkout. Please ensure you are signed in.');
                          }
                        }}>
                          Pay via MockGateway
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
          </div>
        </section>
      </div>);
    }
    return (<div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="relative py-24 overflow-hidden">
        <div className="absolute inset-0 parallax-bg opacity-40"/>
        <div className="container mx-auto px-6 lg:px-8 relative z-10">
          <div className="text-center max-w-4xl mx-auto">
            <div className="inline-flex items-center gap-2 glass rounded-full px-6 py-3 mb-8 border border-sapphire/30">
              <Plane className="h-5 w-5 text-sapphire"/>
              <span className="text-sm font-medium bg-gradient-to-r from-sapphire-light to-emerald-light bg-clip-text text-transparent">
                Flight Comparison Engine
              </span>
            </div>
            <h1 className="font-haglos text-5xl md:text-7xl font-bold mb-8 bg-gradient-to-r from-sapphire-light to-emerald-light bg-clip-text text-transparent">
              COMPARE FLIGHTS
            </h1>
            <p className="text-xl text-muted-foreground leading-relaxed mb-12">
              Find and compare the best flight deals from hundreds of airlines. 
              Save time and money with our advanced comparison tools.
            </p>
          </div>
        </div>
      </section>

      {/* Search and Filters */}
      <section className="py-8 bg-muted/30">
        <div className="container mx-auto px-6 lg:px-8">
          <div className="grid md:grid-cols-5 gap-4 mb-6">
            <div>
              <Label htmlFor="from">From</Label>
              <Input id="from" list="voyegra-flight-sources" placeholder="All Origins (e.g. Delhi)" value={fromCity} onChange={(e) => setFromCity(e.target.value)}/>
              <datalist id="voyegra-flight-sources">
                {cityOptions.sources.map((c) => <option key={c} value={c}/>)}
              </datalist>
            </div>
            <div>
              <Label htmlFor="to">To</Label>
              <Input id="to" list="voyegra-flight-destinations" placeholder="All Destinations (e.g. Mumbai)" value={toCity} onChange={(e) => setToCity(e.target.value)}/>
              <datalist id="voyegra-flight-destinations">
                {cityOptions.destinations.map((c) => <option key={c} value={c}/>)}
              </datalist>
            </div>
            <div>
              <Label htmlFor="departure">Departure</Label>
              <Input id="departure" type="date" value={departureDate} onChange={(event) => {
                setDepartureDate(event.target.value);
                if (event.target.value) setDepartureDateError('');
              }} aria-invalid={Boolean(departureDateError)} aria-describedby={departureDateError ? 'departure-error' : undefined}/>
              {departureDateError && <p id="departure-error" role="alert" className="mt-1 text-sm text-destructive">{departureDateError}</p>}
            </div>
            <div>
              <Label htmlFor="passengers">Passengers</Label>
              <Select value={passengersCount} onValueChange={setPassengersCount}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1">1 Adult</SelectItem>
                  <SelectItem value="2">2 Adults</SelectItem>
                  <SelectItem value="3">3 Adults</SelectItem>
                  <SelectItem value="4">4+ Adults</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button type="button" onClick={handleFlightSearch} className="mt-6 bg-gradient-to-r from-sapphire to-emerald hover:opacity-90">
              Search Flights
            </Button>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <Button variant="outline" onClick={() => setShowFilters(!showFilters)} className="flex items-center gap-2">
              <Filter className="h-4 w-4"/>
              Filters
              {showFilters ? <ChevronUp className="h-4 w-4"/> : <ChevronDown className="h-4 w-4"/>}
            </Button>
            
            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger className="w-48">
                <ArrowUpDown className="h-4 w-4 mr-2"/>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="price">Sort by Price</SelectItem>
                <SelectItem value="duration">Sort by Duration</SelectItem>
                <SelectItem value="rating">Sort by Rating</SelectItem>
                <SelectItem value="departure">Sort by Departure</SelectItem>
              </SelectContent>
            </Select>

            {compareList.length > 0 && (<Button variant="outline" className="flex items-center gap-2">
                <GitCompare className="h-4 w-4"/>
                Compare ({compareList.length})
              </Button>)}

            <div className="ml-auto text-sm text-muted-foreground">
              {filteredAndSortedFlights.length} flights found
            </div>
          </div>

          {/* Advanced Filters */}
          {showFilters && (<Card className="mt-4">
              <CardContent className="p-6">
                <div className="grid md:grid-cols-4 gap-6">
                  <div>
                    <Label className="text-sm font-medium mb-3 block">Price Range</Label>
                    <Slider value={filterOptions.priceRange} onValueChange={(value) => setFilterOptions(prev => ({ ...prev, priceRange: value }))} min={0} max={3000} step={50} className="w-full"/>
                    <div className="flex justify-between text-xs text-muted-foreground mt-1">
                      <span>${filterOptions.priceRange[0]}</span>
                      <span>${filterOptions.priceRange[1]}</span>
                    </div>
                  </div>

                  <div>
                    <Label className="text-sm font-medium mb-3 block">Stops</Label>
                    <Select value={filterOptions.stops} onValueChange={(value) => setFilterOptions(prev => ({ ...prev, stops: value }))}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="any">Any</SelectItem>
                        <SelectItem value="direct">Direct only</SelectItem>
                        <SelectItem value="1-stop">1 stop</SelectItem>
                        <SelectItem value="2-plus">2+ stops</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label className="text-sm font-medium mb-3 block">Airlines</Label>
                    <div className="space-y-2 max-h-32 overflow-y-auto">
                      {Array.from(new Set(flights.map(f => f.airline))).map(airline => (<div key={airline} className="flex items-center space-x-2">
                          <Checkbox id={airline} checked={filterOptions.airlines.includes(airline)} onCheckedChange={(checked) => {
                    if (checked) {
                        setFilterOptions(prev => ({ ...prev, airlines: [...prev.airlines, airline] }));
                    }
                    else {
                        setFilterOptions(prev => ({ ...prev, airlines: prev.airlines.filter(a => a !== airline) }));
                    }
                }}/>
                          <Label htmlFor={airline} className="text-sm">{airline}</Label>
                        </div>))}
                    </div>
                  </div>

                  <div>
                    <Label className="text-sm font-medium mb-3 block">Duration (hours)</Label>
                    <Slider value={filterOptions.duration} onValueChange={(value) => setFilterOptions(prev => ({ ...prev, duration: value }))} min={0} max={24} step={1} className="w-full"/>
                    <div className="flex justify-between text-xs text-muted-foreground mt-1">
                      <span>{filterOptions.duration[0]}h</span>
                      <span>{filterOptions.duration[1]}h+</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>)}
        </div>
      </section>

      {/* Flight Results */}
      <section className="py-8">
        <div className="container mx-auto px-6 lg:px-8">
          <div className="space-y-4">
            
          <div className="flex flex-wrap items-center justify-between gap-2 pb-2">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setShowSavedOnly((prev) => !prev)}
                aria-pressed={showSavedOnly}
                className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${showSavedOnly ? 'border-red-500/60 bg-red-500/15 text-red-400' : 'border-border bg-background/60 text-muted-foreground hover:text-foreground'}`}
              >
                {showSavedOnly ? 'Showing Saved' : 'Saved'} ({savedFlightIds.length})
              </button>
              {compareFlightIds.length > 0 && (
                <button
                  type="button"
                  onClick={() => setShowCompareModal(true)}
                  className="rounded-full border border-sapphire/60 bg-sapphire/15 px-3 py-1 text-xs font-medium text-sapphire hover:bg-sapphire/25"
                >
                  Compare Selected ({compareFlightIds.length}/3)
                </button>
              )}
            </div>
            {flightActionNotice && (
              <p role="status" className="text-xs text-amber-400">{flightActionNotice}</p>
            )}
          </div>
          {showSavedOnly && filteredAndSortedFlights.filter((f) => savedFlightIds.includes(String(f.id))).length === 0 && (
            <div className="rounded-xl border border-border bg-card/60 p-6 text-center text-sm text-muted-foreground">
              No saved flights match your current filters. Tap the heart on any flight to bookmark it.
            </div>
          )}
          {(showSavedOnly ? filteredAndSortedFlights.filter((f) => savedFlightIds.includes(String(f.id))) : filteredAndSortedFlights).map((flight) => (<Card key={flight.id} className="hover:shadow-xl transition-all duration-300 travel-card">
                <CardContent className="p-6">
                  <div className="grid grid-cols-1 lg:grid-cols-6 gap-4 items-center">
                    
                    {/* Airline Info */}
                    <div className="flex items-center gap-3">
                      <img src={flight.logo} alt={flight.airline} className="w-10 h-10 object-contain"/>
                      <div>
                        <p className="font-semibold">{flight.airline}</p>
                        <p className="text-xs text-muted-foreground">{flight.aircraft}</p>
                        <div className="flex items-center gap-1 mt-1">
                          <Star className="h-3 w-3 fill-yellow-400 text-yellow-400"/>
                          <span className="text-xs">{flight.rating}</span>
                          <span className="text-xs text-muted-foreground">({flight.reviews})</span>
                        </div>
                      </div>
                    </div>

                    {/* Route Info */}
                    <div className="lg:col-span-2">
                      <div className="flex items-center justify-between">
                        <div className="text-center">
                          <p className="font-bold text-lg">{flight.departureTime}</p>
                          <p className="text-sm text-muted-foreground">{flight.departure}</p>
                        </div>
                        
                        <div className="flex-1 mx-4">
                          <div className="text-center mb-2">
                            <p className="text-sm text-muted-foreground">{flight.duration}</p>
                          </div>
                          <div className="relative">
                            <div className="h-px bg-border w-full"></div>
                            <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
                              <Plane className="h-4 w-4 text-muted-foreground rotate-90"/>
                            </div>
                          </div>
                          <div className="text-center mt-2">
                            {flight.stops === 0 ? (<Badge variant="secondary" className="text-xs">Direct</Badge>) : (<Badge variant="outline" className="text-xs">
                                {flight.stops} stop{flight.stops > 1 ? 's' : ''}
                              </Badge>)}
                          </div>
                        </div>
                        
                        <div className="text-center">
                          <p className="font-bold text-lg">{flight.arrivalTime}</p>
                          <p className="text-sm text-muted-foreground">{flight.arrival}</p>
                        </div>
                      </div>
                    </div>

                    {/* Amenities */}
                    <div>
                      <div className="flex flex-wrap gap-1 mb-2">
                        {flight.amenities.slice(0, 3).map((amenity, index) => (<div key={index} className="p-1 bg-muted rounded text-muted-foreground">
                            {getAmenityIcon(amenity)}
                          </div>))}
                        {flight.amenities.length > 3 && (<span className="text-xs text-muted-foreground">+{flight.amenities.length - 3}</span>)}
                      </div>
                      <p className="text-xs text-muted-foreground">
                        Cabin: {flight.baggage.cabin} • Checked: {flight.baggage.checked}
                      </p>
                      <p className="text-xs text-emerald">
                        {flight.carbonEmission}t CO₂
                      </p>
                    </div>

                    {/* Price */}
                    <div className="text-center">
                      {flight.originalPrice && (<p className="text-sm text-muted-foreground line-through">{formatPrice(flight.originalPrice, flight.arrival)}</p>)}
                      <p className="text-2xl font-bold text-sapphire">{flight.priceInr != null ? formatINR(flight.priceInr) : formatPrice(flight.price, flight.arrival)}</p>
                      <p className="text-xs text-muted-foreground">per person</p>
                    </div>

                    {/* Actions */}
                    <div className="space-y-2">
                      <Button className="w-full bg-gradient-to-r from-sapphire to-emerald hover:opacity-90" onClick={() => {
                if (!isAuthenticated)
                    return navigate('/signin');
                setSelectedFlight(flight);
                setBookingStep('payment');
            }}>
                        Book Flight
                      </Button>
                      <div className="flex gap-2">
                        <Button variant="outline" size="sm" className="flex-1" onClick={() => setExpandedFlight(expandedFlight === flight.id ? null : flight.id)}>
                          Details
                        </Button>
                        <Button type="button" variant={compareFlightIds.includes(String(flight.id)) ? 'default' : 'outline'} size="sm" onClick={() => toggleCompareFlight(flight.id)} aria-label={compareFlightIds.includes(String(flight.id)) ? 'Remove from comparison' : 'Add to comparison'} aria-pressed={compareFlightIds.includes(String(flight.id))} title={compareFlightIds.includes(String(flight.id)) ? 'Added to compare (click to remove)' : 'Compare flight (up to 3)'}><GitCompare className="h-4 w-4"/></Button>
                        <Button type="button" variant="outline" size="sm" onClick={() => toggleSaveFlight(flight.id)} aria-label={savedFlightIds.includes(String(flight.id)) ? 'Remove from saved flights' : 'Save flight'} aria-pressed={savedFlightIds.includes(String(flight.id))} title={savedFlightIds.includes(String(flight.id)) ? 'Saved' : 'Save flight'} className={savedFlightIds.includes(String(flight.id)) ? 'border-red-500/60 bg-red-500/10 text-red-500 hover:text-red-400' : ''}><Heart className={`h-4 w-4 ${savedFlightIds.includes(String(flight.id)) ? 'fill-red-500 text-red-500' : ''}`}/></Button>
                      </div>
                    </div>
                  </div>

                  {/* Expanded Details */}
                  {expandedFlight === flight.id && (<div className="mt-6 pt-6 border-t">
                      <div className="grid md:grid-cols-3 gap-6">
                        <div>
                          <h4 className="font-semibold mb-3">Flight Details</h4>
                          <div className="space-y-2 text-sm">
                            <div className="flex justify-between">
                              <span>Aircraft:</span>
                              <span>{flight.aircraft}</span>
                            </div>
                            {flight.stopLocations && (<div className="flex justify-between">
                                <span>Via:</span>
                                <span>{flight.stopLocations.join(', ')}</span>
                              </div>)}
                            <div className="flex justify-between">
                              <span>Carbon Emission:</span>
                              <span className="text-emerald">{flight.carbonEmission}t CO₂</span>
                            </div>
                          </div>
                        </div>

                        <div>
                          <h4 className="font-semibold mb-3">Baggage</h4>
                          <div className="space-y-2 text-sm">
                            <div className="flex items-center gap-2">
                              <Luggage className="h-4 w-4"/>
                              <span>Cabin: {flight.baggage.cabin}</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <Luggage className="h-4 w-4"/>
                              <span>Checked: {flight.baggage.checked}</span>
                            </div>
                          </div>
                        </div>

                        <div>
                          <h4 className="font-semibold mb-3">Class Options</h4>
                          <div className="space-y-2 text-sm">
                            <div className="flex justify-between">
                              <span>Economy:</span>
                              <span className="font-semibold">{flight.classesInr?.economy != null ? formatINR(flight.classesInr.economy) : formatPrice(flight.classes.economy, flight.arrival)}</span>
                            </div>
                            {flight.classes.business && (<div className="flex justify-between">
                                <span>Business:</span>
                                <span className="font-semibold">{flight.classesInr?.business != null ? formatINR(flight.classesInr.business) : formatPrice(flight.classes.business, flight.arrival)}</span>
                              </div>)}
                            {flight.classes.first && (<div className="flex justify-between">
                                <span>First:</span>
                                <span className="font-semibold">{flight.classesInr?.first != null ? formatINR(flight.classesInr.first) : formatPrice(flight.classes.first, flight.arrival)}</span>
                              </div>)}
                          </div>
                        </div>
                      </div>
                    </div>)}
                </CardContent>
              </Card>))}
          </div>

          {filteredAndSortedFlights.length === 0 && (<Card>
              <CardContent className="p-12 text-center">
                <Plane className="h-12 w-12 text-muted-foreground mx-auto mb-4"/>
                <h3 className="font-semibold text-lg mb-2">No flights found</h3>
                <p className="text-muted-foreground">
                  Try adjusting your filters or search criteria to find more options.
                </p>
              </CardContent>
            </Card>)}
          {compareFlightIds.length > 0 && !showCompareModal && (
            <div className="fixed bottom-4 left-1/2 z-40 flex w-[calc(100%-2rem)] max-w-xl -translate-x-1/2 items-center justify-between gap-3 rounded-xl border border-sapphire/40 bg-card/95 px-4 py-3 shadow-2xl backdrop-blur">
              <p className="text-xs sm:text-sm font-medium">
                {compareFlightIds.length} flight{compareFlightIds.length > 1 ? 's' : ''} selected to compare
                <span className="text-muted-foreground"> (max 3)</span>
              </p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => { setCompareFlightIds([]); setFlightActionNotice(''); }}
                  className="rounded-lg border border-border px-2.5 py-1.5 text-xs hover:bg-muted"
                >
                  Clear
                </button>
                <button
                  type="button"
                  onClick={() => setShowCompareModal(true)}
                  disabled={compareFlightIds.length < 2}
                  className="rounded-lg bg-gradient-to-r from-sapphire to-emerald px-3 py-1.5 text-xs font-semibold text-white hover:opacity-90 disabled:opacity-50"
                >
                  Compare ({compareFlightIds.length})
                </button>
              </div>
            </div>
          )}

          {showCompareModal && compareFlightIds.length > 0 && (
            <div
              className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
              onClick={() => setShowCompareModal(false)}
            >
              <div
                role="dialog"
                aria-modal="true"
                aria-label="Compare Flights"
                className="w-full max-w-4xl max-h-[85vh] overflow-auto rounded-2xl border border-sapphire/30 bg-card p-5 shadow-2xl space-y-4"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-lg font-semibold">Compare Flights</h3>
                  <button
                    type="button"
                    onClick={() => setShowCompareModal(false)}
                    aria-label="Close comparison"
                    className="rounded-md border border-border px-2.5 py-1 text-sm hover:bg-muted"
                  >
                    &times;
                  </button>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-left text-sm">
                    <thead>
                      <tr className="border-b border-border">
                        <th className="py-2 pr-4 text-xs font-medium text-muted-foreground">Metric</th>
                        {flights.filter((cf) => compareFlightIds.includes(String(cf.id))).map((cf) => (
                          <th key={cf.id} className="min-w-[180px] py-2 px-3 align-top">
                            <div className="flex items-start justify-between gap-2">
                              <div>
                                <p className="font-semibold">{cf.airline}</p>
                                <p className="text-xs font-normal text-muted-foreground">{cf.id}</p>
                              </div>
                              <button
                                type="button"
                                onClick={() => toggleCompareFlight(cf.id)}
                                aria-label="Remove flight"
                                className="text-xs text-muted-foreground hover:text-destructive"
                              >
                                &times;
                              </button>
                            </div>
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border/60">
                      {[
                        { label: 'Route', render: (cf) => `${cf.departure} -> ${cf.arrival}` },
                        { label: 'Schedule', render: (cf) => `${cf.departureTime} - ${cf.arrivalTime}` },
                        { label: 'Duration', render: (cf) => cf.duration },
                        { label: 'Stops', render: (cf) => (cf.stops === 0 ? 'Non-stop' : `${cf.stops} stop${cf.stops > 1 ? 's' : ''}`) },
                        { label: 'Aircraft', render: (cf) => cf.aircraft || '-' },
                        { label: 'Baggage', render: (cf) => `${cf.baggage?.cabin || '7kg'} / ${cf.baggage?.checked || '20kg'}` },
                        { label: 'CO2', render: (cf) => (cf.carbonEmission != null ? `${cf.carbonEmission}t` : '-') },
                        { label: 'Rating', render: (cf) => (cf.rating != null ? `${cf.rating} / 5` : '-') },
                        { label: 'Economy', render: (cf) => formatFlightAmount(cf.classesInr?.economy ?? cf.priceInr, cf.classes?.economy ?? cf.price, cf.arrival) },
                        { label: 'Business', render: (cf) => formatFlightAmount(cf.classesInr?.business ?? (cf.priceInr != null ? Math.round(cf.priceInr * 2.4) : null), cf.classes?.business, cf.arrival) },
                        { label: 'First', render: (cf) => formatFlightAmount(cf.classesInr?.first ?? (cf.priceInr != null ? Math.round(cf.priceInr * 4.2) : null), cf.classes?.first, cf.arrival) },
                      ].map((row) => (
                        <tr key={row.label}>
                          <td className="py-2 pr-4 text-xs font-medium text-muted-foreground">{row.label}</td>
                          {flights.filter((cf) => compareFlightIds.includes(String(cf.id))).map((cf) => (
                            <td key={cf.id} className="py-2 px-3 font-medium">{row.render(cf)}</td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>);
}
