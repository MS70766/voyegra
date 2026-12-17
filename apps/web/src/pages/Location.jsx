import { useEffect, useState } from 'react';
import { MapPin, Globe, Search, Bookmark, Star, Calendar } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { RealWorldMap } from '@/components/RealWorldMap';
import { useAuth } from '@/hooks/use-auth';
import { useNavigate } from 'react-router-dom';
import { toast } from '@/hooks/use-toast';
import { touristPlaces as allTouristPlaces } from '@/lib/tourist-places';
import { getSavedPlaces, removeSavedPlace, savePlace, subscribeToStorage } from '@/lib/demo-storage';
import { aiApi, coreApi } from '@/lib/apiClient';
export default function Location() {
    const [savedLocations, setSavedLocations] = useState(() => getSavedPlaces().map((place) => ({
        id: place.id,
        name: place.name,
        country: place.country,
        lat: place.lat,
        lng: place.lng,
        description: place.description,
        category: place.category,
        savedAt: new Date(place.savedAt)
    })));
    const [selectedLocations, setSelectedLocations] = useState([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [mapMode, setMapMode] = useState('explore');
    const { isAuthenticated } = useAuth();
    const navigate = useNavigate();
    const [dbMonuments, setDbMonuments] = useState([]);

    useEffect(() => {
        aiApi.get('/monuments')
            .then((res) => {
                if (Array.isArray(res.monuments)) {
                    setDbMonuments(res.monuments);
                }
            })
            .catch(() => {});

                const isCleanCoord = (lat, lng, country = '') => {
            const la = Number(lat);
            const ln = Number(lng);
            if (!Number.isFinite(la) || !Number.isFinite(ln)) return false;
            if (Math.abs(la) > 60) return false;
            if (String(country).toLowerCase().includes('india') && (la < 6 || la > 38 || ln < 68 || ln > 98)) return false;
            return true;
        };

        const syncSavedPlaces = async () => {
            const rawLocal = getSavedPlaces();
            rawLocal.forEach((p) => {
                if (!isCleanCoord(p.lat, p.lng, p.country)) removeSavedPlace(p.id);
            });
            const local = getSavedPlaces()
                .filter((place) => isCleanCoord(place.lat, place.lng, place.country))
                .map((place) => ({
                    id: place.id,
                    name: place.name,
                    country: place.country,
                    lat: place.lat,
                    lng: place.lng,
                    description: place.description,
                    category: place.category,
                    savedAt: new Date(place.savedAt)
                }));
            setSavedLocations(local);
            if (isAuthenticated) {
                try {
                    const pinRes = await coreApi.get('/pins');
                    const dbPins = [];
                    for (const p of (pinRes.pins || [])) {
                        if (!isCleanCoord(p.latitude, p.longitude, p.country)) {
                            coreApi.del(`/pins/${p.id}`).catch(() => {});
                            continue;
                        }
                        dbPins.push({
                            id: p.id,
                            remoteId: p.id,
                            name: p.title,
                            country: p.country || 'India',
                            lat: p.latitude,
                            lng: p.longitude,
                            description: p.notes || `${p.city || 'India'} (${p.category})`,
                            category: p.category,
                            savedAt: new Date(p.createdAt)
                        });
                    }
                    setSavedLocations([...dbPins, ...local]);
                } catch {}
            }
        };
        syncSavedPlaces();
        return subscribeToStorage('voyagera_saved_places', syncSavedPlaces);
    }, [isAuthenticated]);
    const saveLocation = (location) => {
        if (!isAuthenticated) {
            navigate('/signin');
            return;
        }
        const place = allTouristPlaces.find((touristPlace) => touristPlace.name === location.name);
        coreApi.post('/pins', { title: location.name, city: location.name.split(',')[0].trim(), country: location.country || 'India', category: 'ATTRACTION', latitude: Number(location.lat), longitude: Number(location.lng), notes: place?.description || 'Saved from Voyegra World Map' }).catch(() => {});
        const result = savePlace({
            placeId: place?.id ?? location.name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
            name: location.name,
            country: location.country || place?.country || 'Unknown',
            lat: location.lat,
            lng: location.lng,
            description: place?.description || `Saved location: ${location.name}`,
            category: 'bookmark',
            highlights: place?.highlights,
            bestTime: place?.bestTime
        });
        if (!result.created) {
            toast({
                title: 'Already saved',
                description: `${location.name} is already in your saved places.`
            });
            return;
        }
        setSavedLocations(getSavedPlaces().map((savedPlace) => ({
            id: savedPlace.id,
            name: savedPlace.name,
            country: savedPlace.country,
            lat: savedPlace.lat,
            lng: savedPlace.lng,
            description: savedPlace.description,
            category: savedPlace.category,
            savedAt: new Date(savedPlace.savedAt)
        })));
        toast({
            title: 'Location saved',
            description: `${location.name} has been added to My Places.`
        });
    };
    const removeLocation = (id) => {
        removeSavedPlace(id);
        coreApi.del(`/pins/${id}`).catch(() => {});
        setSavedLocations(prev => prev.filter(loc => loc.id !== id));
        toast({
            title: 'Location removed',
            description: 'The location has been removed from your saved destinations.'
        });
    };
    const saveAllLocations = (locations) => {
        if (!isAuthenticated) {
            navigate('/signin');
            return;
        }
        const unsavedLocations = locations.filter((location) => !savedLocations.some((savedLocation) => Math.abs(savedLocation.lat - location.lat) < 0.01 && Math.abs(savedLocation.lng - location.lng) < 0.01));
        unsavedLocations.forEach((location) => saveLocation(location));
        toast({
            title: unsavedLocations.length ? 'Plan saved' : 'Plan already saved',
            description: unsavedLocations.length
                ? `${unsavedLocations.length} destination${unsavedLocations.length === 1 ? '' : 's'} added to My Places.`
                : 'All selected destinations are already in My Places.'
        });
    };
    const getSummaryFor = (lat, lng) => {
        const dbMatch = dbMonuments.find(m => Math.abs(Number(m.latitude) - lat) < 0.5 && Math.abs(Number(m.longitude) - lng) < 0.5);
        if (dbMatch) {
            return {
                isTourist: true,
                title: `${dbMatch.monumentName}, ${dbMatch.city}`,
                description: dbMatch.summary,
                bestTime: 'October – March',
                highlights: [dbMatch.dynastyPeriod, `${dbMatch.city}, ${dbMatch.state}`, 'Verified Heritage Archive']
            };
        }
        const found = allTouristPlaces.find(p => Math.abs(p.lat - lat) < 0.5 && Math.abs(p.lng - lng) < 0.5);
        if (found) {
            return {
                isTourist: true,
                title: found.name,
                description: found.description,
                bestTime: found.bestTime,
                highlights: found.highlights
            };
        }
        return {
            isTourist: false,
            title: `Location (${lat.toFixed(2)}, ${lng.toFixed(2)})`,
            description: 'A location with potential tourist interest. Explore nearby cities and attractions.',
            bestTime: 'Check local climate',
            highlights: ['Local culture', 'Points of interest']
        };
    };
    return (<div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="relative pt-24 sm:pt-28 pb-10 sm:pb-16 overflow-hidden">
        <div className="absolute inset-0 parallax-bg opacity-40"/>
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center max-w-4xl mx-auto">
            <div className="inline-flex items-center gap-2 glass rounded-full px-6 py-3 mb-8 border border-sapphire/30">
              <Globe className="h-5 w-5 text-sapphire"/>
              <span className="text-sm font-medium bg-gradient-to-r from-sapphire-light to-emerald-light bg-clip-text text-transparent">
                Interactive Mapping
              </span>
            </div>
            <h1 className="font-haglos text-3xl sm:text-5xl md:text-7xl font-bold mb-6 sm:mb-8 bg-gradient-to-r from-sapphire-light to-emerald-light bg-clip-text text-transparent">
              WORLD MAP
            </h1>
            <p className="text-base sm:text-xl text-muted-foreground leading-relaxed mb-6 sm:mb-10">
              Discover destinations worldwide, pin your dream locations, and save them for future travel planning.
              Your personalized travel map awaits.
            </p>
          </div>
        </div>
      </section>

      {/* Map Controls */}
      <section className="py-8 bg-muted/30">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
            <div className="flex flex-wrap gap-2 sm:gap-4 w-full md:w-auto justify-center md:justify-start">
              <Button variant={mapMode === 'explore' ? 'default' : 'outline'} onClick={() => { setMapMode('explore'); setSelectedLocations([]); }} className="bg-gradient-to-r from-sapphire to-sapphire-dark hover:opacity-90">
                <Search className="h-4 w-4 mr-2"/>
                Explore Mode
              </Button>
              <Button variant={mapMode === 'plan' ? 'default' : 'outline'} onClick={() => { setMapMode('plan'); setSelectedLocations([]); }} className="bg-gradient-to-r from-emerald to-emerald-dark hover:opacity-90">
                <MapPin className="h-4 w-4 mr-2"/>
                Plan Mode
              </Button>
            </div>
            
            <div className="flex flex-wrap sm:flex-nowrap gap-3 items-center w-full md:w-auto">
              <div className="relative flex-1 sm:flex-none min-w-0">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground"/>
                <Input placeholder="Search destinations..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="pl-10 w-full sm:w-64"/>
              </div>
              <Badge variant="secondary">
                {mapMode === 'plan' ? selectedLocations.length : savedLocations.length}{' '}
                {mapMode === 'plan' ? 'Selected' : 'Saved'}
              </Badge>
            </div>
          </div>
        </div>
      </section>

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Interactive Map */}
        <RealWorldMap selectedLocations={selectedLocations} onLocationClick={setSelectedLocations} savedLocations={savedLocations} onSaveLocation={saveLocation} onSaveAllLocations={saveAllLocations} onRemoveLocation={removeLocation} mode={mapMode} searchQuery={searchQuery}/>

        {/* Location Details Below Map */}
        {selectedLocations.length > 0 && (() => {
            const selectedLocation = selectedLocations[0];
            const summary = getSummaryFor(selectedLocation.lat, selectedLocation.lng);
            return (<div className="mt-12">
              <Card>
                <CardHeader>
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 w-full">
                    <div>
                      <CardTitle className="text-2xl sm:text-3xl font-haglos mb-2">{summary.title}</CardTitle>
                      <p className="text-sm text-muted-foreground">
                        Coordinates: {selectedLocation.lat.toFixed(4)}°, {selectedLocation.lng.toFixed(4)}°
                      </p>
                    </div>
                    <div>
                      {summary.isTourist ? (<span className="inline-flex items-center gap-2 bg-emerald/10 text-emerald px-4 py-2 rounded-full text-sm font-medium border border-emerald/20">
                          <MapPin className="h-4 w-4"/>
                          Tourist Destination
                        </span>) : null}
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid lg:grid-cols-2 gap-8">
                    <div className="space-y-6">
                      <div>
                        <h3 className="text-xl font-semibold mb-3 flex items-center gap-2">
                          <Globe className="h-5 w-5 text-sapphire"/>
                          Overview
                        </h3>
                        <p className="text-muted-foreground leading-relaxed">{summary.description}</p>
                      </div>

                      <div>
                        <h3 className="text-xl font-semibold mb-3 flex items-center gap-2">
                          <Calendar className="h-5 w-5 text-emerald"/>
                          Best Time to Visit
                        </h3>
                        <p className="text-muted-foreground">{summary.bestTime}</p>
                      </div>

                      <div>
                        <h3 className="text-xl font-semibold mb-3 flex items-center gap-2">
                          <Star className="h-5 w-5 text-yellow-400"/>
                          Highlights
                        </h3>
                        <ul className="space-y-2">
                          {summary.highlights.map((h) => (<li key={h} className="flex items-center gap-2 text-muted-foreground">
                              <div className="h-2 w-2 rounded-full bg-sapphire"/>
                              {h}
                            </li>))}
                        </ul>
                      </div>
                    </div>

                    <div className="space-y-4">
                      <Button className="w-full bg-gradient-to-r from-emerald to-emerald-dark hover:opacity-90 text-white py-6" onClick={() => saveLocation(selectedLocation)}>
                        <Bookmark className="h-4 w-4 mr-2"/>
                        Save to My Places
                      </Button>
                      <Button variant="outline" className="w-full py-6" onClick={() => navigate(`/accommodation?destination=${encodeURIComponent(selectedLocation.name)}`)}>
                        <Search className="h-4 w-4 mr-2"/>
                        Find Hotels Nearby
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>);
        })()}
      </div>
    </div>);
}
