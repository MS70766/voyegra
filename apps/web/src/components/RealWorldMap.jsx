import 'leaflet/dist/leaflet.css';
import React, { useRef, useState, useEffect, useCallback } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Calendar, MapPin, Star, X } from 'lucide-react';
import { touristPlaces } from '@/lib/tourist-places';
import { aiApi } from '@/lib/apiClient';

function MapResizeHandler({ useMap }) {
    const map = useMap();
    useEffect(() => {
        const handleResize = () => {
            setTimeout(() => map.invalidateSize(), 180);
        };
        window.addEventListener('resize', handleResize);
        window.addEventListener('orientationchange', handleResize);
        return () => {
            window.removeEventListener('resize', handleResize);
            window.removeEventListener('orientationchange', handleResize);
        };
    }, [map]);
    return null;
}

function SearchFocus({ useMap, normalizedSearch, match }) {
    const map = useMap();
    useEffect(() => {
        if (normalizedSearch && match) {
            map.flyTo([match.lat, match.lng], Math.max(map.getZoom(), 5), {
                animate: true,
                duration: 1.6,
                easeLinearity: 0.25
            });
        }
    }, [map, normalizedSearch, match?.id]);
    return null;
}

export function RealWorldMap({ selectedLocations = [], onLocationClick, savedLocations = [], onSaveLocation, onSaveAllLocations, onRemoveLocation, mode = 'explore', searchQuery = '' }) {
    const containerRef = useRef(null);
    const [rl, setRl] = useState(null);
    const [L, setL] = useState(null);
    const [hoverLatLng, setHoverLatLng] = useState(null);
    const [summaryPlace, setSummaryPlace] = useState(null);
    const [summaryPosition, setSummaryPosition] = useState({ x: 16, y: 96 });
    const clickTimerRef = useRef(null);
    const markerIconsRef = useRef(new Map());
    useEffect(() => () => clearTimeout(clickTimerRef.current), []);
    useEffect(() => {
        clearTimeout(clickTimerRef.current);
        setSummaryPlace(null);
    }, [mode]);
    useEffect(() => {
        if (!summaryPlace) return;
        const handleKeyDown = (event) => {
            if (event.key === 'Escape') setSummaryPlace(null);
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [summaryPlace]);
    const famousExploreIds = new Set([
        'paris',
        'tokyo',
        'new-york',
        'bali',
        'barcelona',
        'dubai',
        'london',
        'rome',
        'sydney',
    ]);
    const [dbMonumentPlaces, setDbMonumentPlaces] = useState([]);
    useEffect(() => {
        let active = true;
        aiApi.get('/monuments')
            .then((res) => {
                if (!active || !Array.isArray(res.monuments)) return;
                const mapped = res.monuments
                    .filter((m) => { const la = Number(m.latitude); const ln = Number(m.longitude); return Number.isFinite(la) && Number.isFinite(ln) && la >= 6 && la <= 38 && ln >= 68 && ln <= 98; })
                    .map((m) => ({
                        id: `db-${m.monumentSlug}`,
                        name: `${m.monumentName}, ${m.city}`,
                        country: `${m.state}, India`,
                        category: 'Heritage',
                        lat: Number(m.latitude),
                        lng: Number(m.longitude),
                        description: m.summary || `${m.monumentName} in ${m.city}, ${m.state}.`,
                        bestTime: 'October – March',
                        highlights: [m.dynastyPeriod || 'UNESCO Heritage', `${m.city}, ${m.state}`, 'Verified MongoDB Archive']
                    }));
                setDbMonumentPlaces(mapped);
            })
            .catch(() => {});
        return () => { active = false; };
    }, []);

    const allPlaces = [...dbMonumentPlaces, ...touristPlaces];
    const modePlaces = mode === 'explore'
        ? [...dbMonumentPlaces, ...touristPlaces.filter((place) => famousExploreIds.has(place.id))]
        : allPlaces;
    const normalizedSearch = searchQuery.trim().toLowerCase();
    const visiblePlaces = normalizedSearch
        ? modePlaces.filter((place) => `${place.name} ${place.country} ${place.category} ${place.highlights.join(' ')}`.toLowerCase().includes(normalizedSearch))
        : modePlaces;
    useEffect(() => {
        let mounted = true;
        async function loadLeaflet() {
            if (typeof window === 'undefined')
                return;
            try {
                const rlMod = await import('react-leaflet');
                const Lraw = await import('leaflet');
                const Lmod = Lraw.default || Lraw;
                try {
                    delete Lmod.Icon.Default.prototype._getIconUrl;
                }
                catch (e) {
                    // ignore
                }
                ;
                Lmod.Icon.Default.mergeOptions({
                    iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
                    iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
                    shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png'
                });
                if (mounted) {
                    setRl(rlMod);
                    setL(Lmod);
                }
            }
            catch (e) {
                // ignore
            }
        }
        loadLeaflet();
        return () => { mounted = false; };
    }, []);
    // Explore selects a famous place for details; Plan builds a multi-stop wishlist.
    const handleMarkerClick = useCallback((place) => {
        if (mode !== 'plan') return;
        const isSelected = selectedLocations.some(loc => loc.id === place.id);
        const newSelected = isSelected
            ? selectedLocations.filter(loc => loc.id !== place.id)
            : [...selectedLocations, { id: place.id, lat: place.lat, lng: place.lng, name: place.name }];
        onLocationClick?.(newSelected);
    }, [mode, selectedLocations, onLocationClick]);
    const removeSelected = useCallback((id) => {
        const newSelected = selectedLocations.filter(loc => loc.id !== id);
        if (onLocationClick) {
            onLocationClick(newSelected);
        }
    }, [selectedLocations, onLocationClick]);
    if (!rl || !L) {
        return (<Card>
        <CardContent>
          <div style={{ height: 300 }} className="flex items-center justify-center">Loading map...</div>
        </CardContent>
      </Card>);
    }
    const { MapContainer, TileLayer, Marker, useMapEvents, useMap } = rl;
    function ClickHandler() {
        useMapEvents({
            click(e) {
                const { lat, lng } = e.latlng;
                // Find nearest tourist place
                const nearest = visiblePlaces.map(p => ({
                    p,
                    d: Math.hypot((p.lat - lat) * 111, (p.lng - lng) * (111 * Math.cos((lat * Math.PI) / 180)))
                })).sort((a, b) => a.d - b.d)[0];
                // If user clicks very close to a marker, it will be handled by marker click handler
                // If they click in empty space near a place (within 50km in plan mode), allow selection
                if (mode === 'plan' && nearest && nearest.d < 50) {
                    handleMarkerClick(nearest.p);
                }
            }
        });
        return null;
    }
    const createMarkerIcon = (isTourist, isSelected, isHovered) => {
        const key = `${isTourist}-${isSelected}-${isHovered}`;
        if (markerIconsRef.current.has(key)) return markerIconsRef.current.get(key);
        const size = isSelected ? 28 : isHovered ? 24 : 20;
        const offsetY = size + 4;
        if (isTourist) {
            const color = isSelected ? '%2307c2f9' : isHovered ? '%2307c2f9' : '%2322c55e';
            const icon = L.icon({
                iconUrl: `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size + 8}" viewBox="0 0 24 32"><path fill="${color}" stroke="white" stroke-width="1.5" d="M12 1C7 1 3.5 4.5 3.5 8.5c0 6.5 8 20 8 20s8-13.5 8-20c0-4-3.5-7.5-8-7.5zm0 11c-1.65 0-3-1.35-3-3s1.35-3 3-3 3 1.35 3 3-1.35 3-3 3z"/></svg>`,
                iconSize: [size, size + 8],
                iconAnchor: [size / 2, offsetY],
                popupAnchor: [0, -(offsetY + 5)],
                tooltipAnchor: [size / 2, -offsetY],
                className: `voyagera-map-marker cursor-pointer${isSelected ? ' voyagera-map-marker-selected' : ''}`
            });
            markerIconsRef.current.set(key, icon);
            return icon;
        }
        else {
            const color = '%236b7280';
            return L.icon({
                iconUrl: `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size + 8}" viewBox="0 0 24 32"><circle cx="12" cy="10" r="6" fill="${color}" stroke="white" stroke-width="1"/><path fill="${color}" d="M12 10v15"/></svg>`,
                iconSize: [size, size + 8],
                iconAnchor: [size / 2, offsetY],
                popupAnchor: [0, -(offsetY + 5)],
                tooltipAnchor: [size / 2, -offsetY]
            });
        }
    };
    const atlasTiles = 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Physical_Map/MapServer/tile/{z}/{y}/{x}';
    const atlasLabels = 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Reference_Overlay/MapServer/tile/{z}/{y}/{x}';
    return (<div>
      <Card>
        <CardContent className="p-0 relative">
          <div ref={containerRef} className="voyagera-atlas-frame relative h-[360px] sm:h-[480px] lg:h-[600px] xl:h-[650px] rounded-xl overflow-hidden shadow-xl">
            <MapContainer center={[22.5, 79.0]} zoom={4} doubleClickZoom={false} className="voyagera-atlas-map" style={{ height: '100%', width: '100%' }} preferCanvas={true}>
              <TileLayer url={atlasTiles} attribution='Tiles &copy; <a href="https://www.esri.com/">Esri</a> &mdash; Sources: GEBCO, NOAA, National Geographic, Garmin, and GIS User Community'/>
              <TileLayer url={atlasLabels} attribution='&copy; Esri — World Reference Overlay' opacity={0.9}/>

              <MapResizeHandler useMap={useMap}/>
              <SearchFocus useMap={useMap} normalizedSearch={normalizedSearch} match={visiblePlaces[0]}/>
              <ClickHandler />

              {/* Hover tracker for plan mode */}
              {(() => {
            function HoverTracker(props) {
                useMapEvents({
                    mousemove(e) { props.onMove(e.latlng); },
                    mouseout() { props.onMove(null); }
                });
                return null;
            }
            return <HoverTracker onMove={(ll) => setHoverLatLng(ll)}/>;
        })()}


              {/* Render curated tourist places, or only the matching results while searching */}
              {visiblePlaces.map((place) => {
            const isSelected = selectedLocations.some(loc => loc.id === place.id);
            const isSaved = savedLocations.some(loc => loc.name === place.name);
            const isSearchMatch = Boolean(normalizedSearch);
            const showAsSelected = (mode === 'plan' && isSelected) || isSearchMatch;
            const showSummary = (event) => {
                const { clientX: x, clientY: y } = event.originalEvent || {};
                if (typeof x === 'number' && typeof y === 'number') {
                    const width = Math.min(320, window.innerWidth - 32);
                    setSummaryPosition({
                        x: Math.max(16, Math.min(x + 12, window.innerWidth - width - 16)),
                        y: Math.max(88, Math.min(y + 12, window.innerHeight - 320))
                    });
                }
                setSummaryPlace(place);
            };
            return (<Marker key={place.id} position={[place.lat, place.lng]} title={place.name} alt={place.name} icon={createMarkerIcon(true, showAsSelected, false)} eventHandlers={{
                    click: (event) => {
                        event.originalEvent?.stopPropagation();
                        showSummary(event);
                        if (event.originalEvent?.detail > 1) return;
                        clearTimeout(clickTimerRef.current);
                        clickTimerRef.current = setTimeout(() => handleMarkerClick(place), 450);
                    },
                    dblclick: (event) => {
                        event.originalEvent?.stopPropagation();
                        clearTimeout(clickTimerRef.current);
                        showSummary(event);
                        onSaveLocation?.(place);
                    },
                    mouseover: showSummary,
                    mouseout: () => setSummaryPlace(null)
                }} />);
        })}

              {/* Hover pin in plan mode */}
              {mode === 'plan' && hoverLatLng && (<Marker position={[hoverLatLng.lat, hoverLatLng.lng]} interactive={false} icon={L.icon({
                iconUrl: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="18" height="24" viewBox="0 0 24 36"><path fill="%23d6336c" opacity="0.7" d="M12 0C7 0 3 4 3 9c0 7.5 9 19 9 19s9-11.5 9-19c0-5-4-9-9-9zM12 13.5a4.5 4.5 0 1 1 0-9 4.5 4.5 0 0 1 0 9z"/></svg>',
                iconSize: [18, 24],
                iconAnchor: [9, 24],
                popupAnchor: [0, -24]
            })}/>)}
            </MapContainer>
            <div className="pointer-events-none hidden sm:block absolute left-4 top-4 z-[500] rounded-xl border border-white/50 bg-white/85 px-3 py-2.5 sm:px-4 sm:py-3 shadow-lg backdrop-blur-md dark:border-slate-700/60 dark:bg-slate-950/80">
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">Voyagera Atlas</p>
              <p className="mt-1 text-sm font-medium text-slate-800 dark:text-slate-100">{mode === 'plan' ? 'Build your route' : 'Explore the world'}</p>
              <div className="mt-2 flex items-center gap-3 text-[10px] text-slate-600 dark:text-slate-300">
                <span className="flex items-center gap-1"><i className="h-2.5 w-2.5 rounded-full bg-sky-400"/>Water</span>
                <span className="flex items-center gap-1"><i className="h-2.5 w-2.5 rounded-full bg-lime-500"/>Land</span>
                <span className="flex items-center gap-1"><i className="h-2.5 w-2.5 rounded-full bg-emerald-500"/>Places</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {summaryPlace && (<div role="status" aria-live="polite" aria-labelledby="map-summary-title" aria-describedby="map-summary-description" className="pointer-events-none fixed z-[1000] w-[calc(100%-2rem)] sm:max-w-xs max-h-[min(55vh,20rem)] overflow-y-auto rounded-xl border border-sapphire/30 bg-card p-4 shadow-xl max-sm:!left-4 max-sm:!top-auto max-sm:bottom-4" style={{ left: summaryPosition.x, top: summaryPosition.y }}>
          <div>
            <p className="mb-1 flex items-center gap-1 text-xs font-medium uppercase tracking-wider text-emerald"><MapPin className="h-3.5 w-3.5"/> Destination summary</p>
            <h2 id="map-summary-title" className="font-haglos text-xl font-bold">{summaryPlace.name}</h2>
            <p id="map-summary-description" className="mt-2 text-sm text-muted-foreground">{summaryPlace.description}</p>
          </div>
          <p className="mt-4 flex items-start gap-2 text-sm"><Calendar className="mt-0.5 h-4 w-4 shrink-0 text-emerald"/><span><strong>Best time:</strong> {summaryPlace.bestTime}</span></p>
          <p className="mt-2 flex items-start gap-2 text-sm"><Star className="mt-0.5 h-4 w-4 shrink-0 text-yellow-400"/><span><strong>Highlights:</strong> {summaryPlace.highlights.join(', ')}</span></p>
          <p className="mt-3 text-xs text-muted-foreground">Double-click the pin to save this destination.</p>
        </div>)}

      {normalizedSearch && visiblePlaces.length === 0 && (<div className="mt-4 p-4 rounded-lg border border-amber-200 bg-amber-50 text-amber-900 dark:border-amber-800 dark:bg-amber-950/30 dark:text-amber-200">
          No curated tourist destination matches “{searchQuery}”. Try a city, country, or landmark such as Paris, Japan, or Eiffel Tower.
        </div>)}

      {/* Saved/Selected Locations Display */}
      {mode === 'explore' && savedLocations.length > 0 && (<div className="mt-6 p-6 bg-gradient-to-r from-emerald/5 to-emerald/2 rounded-lg border border-emerald/20">
          <h3 className="font-semibold text-lg mb-4">Saved Destinations ({savedLocations.length})</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {savedLocations.map((location) => (<div key={location.id} className="flex items-center justify-between bg-white dark:bg-slate-800 p-4 rounded-lg border border-emerald/20 hover:border-emerald/50 transition-colors">
                <div>
                  <p className="font-medium text-sm">{location.name}</p>
                  <p className="text-xs text-muted-foreground">{location.country}</p>
                  <p className="text-xs text-muted-foreground">
                    {location.lat.toFixed(4)}°, {location.lng.toFixed(4)}°
                  </p>
                </div>
                <Button variant="ghost" size="sm" onClick={() => onRemoveLocation && onRemoveLocation(location.id)} className="h-6 w-6 p-0 hover:bg-red-50 hover:text-red-600">
                  <X className="h-4 w-4"/>
                </Button>
              </div>))}
          </div>
        </div>)}

      {mode === 'plan' && selectedLocations.length > 0 && (<div className="mt-6 p-6 bg-gradient-to-r from-sapphire/5 to-emerald/5 rounded-lg border border-sapphire/20">
          <h3 className="font-semibold text-lg mb-4">Selected Destinations ({selectedLocations.length})</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {selectedLocations.map((location) => (<div key={location.id} className="flex items-center justify-between bg-white dark:bg-slate-800 p-4 rounded-lg border border-sapphire/20 hover:border-sapphire/50 transition-colors">
                <div>
                  <p className="font-medium text-sm">{location.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {location.lat.toFixed(4)}°, {location.lng.toFixed(4)}°
                  </p>
                </div>
                <Button variant="ghost" size="sm" onClick={() => removeSelected(location.id)} className="h-6 w-6 p-0 hover:bg-red-50 hover:text-red-600">
                  <X className="h-4 w-4"/>
                </Button>
              </div>))}
          </div>
          <div className="mt-4 flex gap-2">
            <Button className="flex-1 bg-gradient-to-r from-emerald to-emerald-dark hover:opacity-90" onClick={() => {
                const locationsToSave = selectedLocations.flatMap((location) => {
                    const place = touristPlaces.find((touristPlace) => touristPlace.id === location.id);
                    return place ? [{ lat: place.lat, lng: place.lng, name: place.name, country: place.country }] : [];
                });
                if (onSaveAllLocations) {
                    onSaveAllLocations(locationsToSave);
                }
                else {
                    locationsToSave.forEach((location) => onSaveLocation?.(location));
                }
            }}>
              Save All Locations
            </Button>
            <Button variant="outline" className="flex-1" onClick={() => {
                if (onLocationClick) {
                    onLocationClick([]);
                }
            }}>
              Clear All
            </Button>
          </div>
        </div>)}

      {/* Instructions */}
      {((mode === 'explore' && savedLocations.length === 0) || (mode === 'plan' && selectedLocations.length === 0)) && (<div className="mt-6 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
          <p className="text-sm text-blue-800 dark:text-blue-300">
            <strong>Tip:</strong> Hover or click a green marker for its summary. Double-click a marker to save it to My Places. {mode === 'plan' && 'Click markers to add them to your plan, then save them all at once.'}
          </p>
        </div>)}
    </div>);
}
