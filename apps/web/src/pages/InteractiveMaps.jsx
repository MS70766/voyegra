import { Map, Layers, MapPin, Navigation, Eye, Zap, Download, Share2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { useState, useEffect } from 'react';
import { aiApi } from '@/lib/apiClient';
const mapLayers = [
    {
        id: 'attractions',
        name: 'Tourist Attractions',
        description: 'Major landmarks, museums, and points of interest',
        icon: '🎯',
        features: ['Landmarks', 'Museums', 'Historical Sites', 'Monuments']
    },
    {
        id: 'restaurants',
        name: 'Food & Dining',
        description: 'Local restaurants, cafes, and food markets',
        icon: '🍽️',
        features: ['Restaurants', 'Street Food', 'Cafes', 'Markets']
    },
    {
        id: 'accommodation',
        name: 'Accommodation',
        description: 'Hotels, hostels, and vacation rentals',
        icon: '🏨',
        features: ['Hotels', 'Hostels', 'Airbnbs', 'Resorts']
    },
    {
        id: 'transport',
        name: 'Transportation',
        description: 'Transit stations, rental services, and routes',
        icon: '🚇',
        features: ['Metro', 'Bus Stations', 'Taxis', 'Rental Services']
    },
    {
        id: 'nature',
        name: 'Nature & Parks',
        description: 'Parks, hiking trails, and natural attractions',
        icon: '🌲',
        features: ['Parks', 'Trails', 'Beaches', 'Natural Sites']
    },
    {
        id: 'nightlife',
        name: 'Nightlife & Entertainment',
        description: 'Bars, clubs, theaters, and entertainment venues',
        icon: '🎉',
        features: ['Bars', 'Clubs', 'Theaters', 'Entertainment']
    },
    {
        id: 'shopping',
        name: 'Shopping Districts',
        description: 'Markets, malls, and shopping areas',
        icon: '🛍️',
        features: ['Markets', 'Malls', 'Boutiques', 'Souvenirs']
    },
    {
        id: 'culture',
        name: 'Cultural Sites',
        description: 'Temples, galleries, and cultural institutions',
        icon: '🎨',
        features: ['Temples', 'Galleries', 'Archives', 'Cultural Centers']
    }
];
const interactiveMaps = [
    {
        id: 'paris-metro',
        title: 'Paris Metro & District Map',
        destination: 'Paris',
        country: 'France',
        mapType: 'Transportation',
        description: 'Interactive Paris Metro map with all lines, stations, and connections. Plus district boundaries and major attractions.',
        features: ['All Metro Lines', 'RER Network', 'Bus Routes', 'District Boundaries'],
        downloads: 12456,
        rating: 4.9,
        views: 34567
    },
    {
        id: 'tokyo-neighborhoods',
        title: 'Tokyo Neighborhoods Guide Map',
        destination: 'Tokyo',
        country: 'Japan',
        mapType: 'Districts',
        description: 'Interactive map showing Tokyo neighborhoods, their characteristics, best attractions, and recommended areas for different travelers.',
        features: ['23 Neighborhoods', 'Area Profiles', 'Attractions', 'Dining Hubs'],
        downloads: 8934,
        rating: 4.8,
        views: 26734
    },
    {
        id: 'rome-walking',
        title: 'Rome Historical Walking Routes',
        destination: 'Rome',
        country: 'Italy',
        mapType: 'Routes',
        description: 'Curated walking routes through Rome\'s historical districts with stops at major sites, hidden gems, and local restaurants.',
        features: ['5 Routes', 'Historical Info', 'Restaurants', 'Hidden Gems'],
        downloads: 15678,
        rating: 4.85,
        views: 42156
    },
    {
        id: 'new-york-subway',
        title: 'NYC Subway & Neighborhoods',
        destination: 'New York',
        country: 'USA',
        mapType: 'Transportation',
        description: 'Complete NYC subway map with neighborhoods, attractions by borough, and nightlife areas.',
        features: ['All Lines', 'Boroughs', 'Neighborhoods', 'Major Attractions'],
        downloads: 21345,
        rating: 4.8,
        views: 58932
    },
    {
        id: 'bali-beaches',
        title: 'Bali Beaches & Surf Spots',
        destination: 'Bali',
        country: 'Indonesia',
        mapType: 'Beaches',
        description: 'Interactive map of all Bali beaches with difficulty levels, best seasons, facilities, and nearby accommodation.',
        features: ['All Beaches', 'Surf Spots', 'Facilities', 'Best Seasons'],
        downloads: 11234,
        rating: 4.7,
        views: 29876
    },
    {
        id: 'london-tourism',
        title: 'London Complete Tourism Map',
        destination: 'London',
        country: 'UK',
        mapType: 'General',
        description: 'Comprehensive London map with all attractions, museums, theaters, restaurants, and transport links.',
        features: ['Attractions', 'Museums', 'Theaters', 'All Districts'],
        downloads: 18765,
        rating: 4.85,
        views: 51234
    }
];
export default function InteractiveMaps() {
    const [mapsCatalog, setMapsCatalog] = useState(interactiveMaps);
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedType, setSelectedType] = useState('');
    const [activeMapId, setActiveMapId] = useState(null);

    useEffect(() => {
        aiApi.get('/monuments')
            .then((res) => {
                if (Array.isArray(res.monuments) && res.monuments.length > 0) {
                    const heritageMaps = res.monuments.map((m, idx) => ({
                        id: m.monumentSlug || `monument-${idx}`,
                        title: `${m.monumentName} Heritage Map`,
                        destination: m.city,
                        country: `${m.state}, India`,
                        mapType: 'Heritage & Routes',
                        description: m.summary,
                        features: [m.dynastyPeriod, `Lat ${Number(m.latitude).toFixed(2)}°`, `Lng ${Number(m.longitude).toFixed(2)}°`, 'RAG Verified'],
                        downloads: 4200 + idx * 310,
                        rating: 4.9,
                        views: 14500 + idx * 950
                    }));
                    setMapsCatalog([...heritageMaps, ...interactiveMaps]);
                }
            })
            .catch(() => {});
    }, []);

    const allMapTypes = Array.from(new Set(mapsCatalog.map(m => m.mapType)));
    const filteredMaps = mapsCatalog.filter(map => {
        const matchesSearch = map.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            map.destination.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesType = !selectedType || map.mapType === selectedType;
        return matchesSearch && matchesType;
    });
    return (<div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="relative py-24 overflow-hidden">
        <div className="absolute inset-0 parallax-bg opacity-40"/>
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center max-w-4xl mx-auto">
            <div className="inline-flex items-center gap-2 glass rounded-full px-6 py-3 mb-8 border border-sapphire/30">
              <Map className="h-5 w-5 text-sapphire"/>
              <span className="text-sm font-medium bg-gradient-to-r from-sapphire-light to-emerald-light bg-clip-text text-transparent">
                Explore with Advanced Mapping
              </span>
            </div>
            <h1 className="font-haglos text-3xl sm:text-5xl md:text-7xl font-bold mb-8 bg-gradient-to-r from-sapphire-light to-emerald-light bg-clip-text text-transparent">
              INTERACTIVE MAPS
            </h1>
            <p className="text-xl text-muted-foreground leading-relaxed mb-8">
              Explore destinations with detailed, interactive maps. Find attractions, routes, and hidden gems 
              tailored to your travel style.
            </p>
          </div>
        </div>
      </section>

      {/* Map Layers Overview */}
      <section className="py-20 bg-muted/30">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mx-auto">
            <h2 className="font-haglos text-3xl font-bold mb-12 text-center">Interactive Map Features</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {mapLayers.map(layer => (<Card key={layer.id} className="hover:shadow-lg transition-shadow">
                  <CardContent className="pt-6 text-center">
                    <div className="text-3xl mb-2">{layer.icon}</div>
                    <p className="text-sm font-semibold">{layer.name}</p>
                    <p className="text-xs text-muted-foreground mt-1">{layer.description}</p>
                  </CardContent>
                </Card>))}
            </div>
          </div>
        </div>
      </section>

      {/* Search Section */}
      <section className="py-12 bg-background border-b">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mx-auto space-y-4">
            <div className="relative">
              <div className="absolute left-4 top-1/2 transform -translate-y-1/2">
                <Navigation className="h-5 w-5 text-muted-foreground"/>
              </div>
              <Input placeholder="Search maps by destination..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="pl-12 h-12 text-base"/>
            </div>

            <div className="flex flex-wrap gap-2">
              <Button variant={!selectedType ? 'default' : 'outline'} size="sm" onClick={() => setSelectedType('')} className={!selectedType ? 'bg-gradient-to-r from-sapphire to-emerald' : ''}>
                All Maps
              </Button>
              {allMapTypes.map(type => (<Button key={type} variant={selectedType === type ? 'default' : 'outline'} size="sm" onClick={() => setSelectedType(type)} className={selectedType === type ? 'bg-gradient-to-r from-sapphire to-emerald' : ''}>
                  {type}
                </Button>))}
            </div>
          </div>
        </div>
      </section>

      {/* Maps Grid */}
      <section className="py-20">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          {filteredMaps.length > 0 ? (<div className="grid md:grid-cols-2 gap-8">
              {filteredMaps.map(map => (<Card key={map.id} className="overflow-hidden hover:shadow-xl transition-all duration-300 flex flex-col h-full">
                  <div className="relative bg-gradient-to-br from-sapphire/20 to-emerald/20 h-48 flex items-center justify-center group cursor-pointer" onClick={() => setActiveMapId(activeMapId === map.id ? null : map.id)}>
                    <Map className="h-16 w-16 text-sapphire opacity-40 group-hover:opacity-60 transition-opacity"/>
                  </div>

                  <CardHeader>
                    <div className="space-y-2">
                      <CardTitle className="text-xl font-haglos">{map.title}</CardTitle>
                      <p className="text-sm text-muted-foreground flex items-center gap-1">
                        <MapPin className="h-4 w-4"/>
                        {map.destination}, {map.country}
                      </p>
                    </div>
                  </CardHeader>

                  <CardContent className="flex-1 flex flex-col justify-between space-y-4">
                    <div className="space-y-4">
                      <p className="text-sm text-muted-foreground">{map.description}</p>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm">
                        <div className="flex items-center gap-2 bg-muted/50 p-2 rounded">
                          <Eye className="h-4 w-4 text-muted-foreground"/>
                          <div>
                            <p className="text-xs text-muted-foreground">Views</p>
                            <p className="font-medium text-sm">{(map.views / 1000).toFixed(0)}K</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 bg-muted/50 p-2 rounded">
                          <Download className="h-4 w-4 text-muted-foreground"/>
                          <div>
                            <p className="text-xs text-muted-foreground">Downloads</p>
                            <p className="font-medium text-sm">{(map.downloads / 1000).toFixed(1)}K</p>
                          </div>
                        </div>
                      </div>

                      <div>
                        <p className="text-xs font-medium mb-2 text-muted-foreground">Key Features</p>
                        <div className="flex flex-wrap gap-1">
                          {map.features.map((feature, idx) => (<Badge key={idx} variant="secondary" className="text-xs">
                              {feature}
                            </Badge>))}
                        </div>
                      </div>
                    </div>

                    <div className="pt-4 border-t space-y-2">
                      <div className="flex items-center gap-2">
                        <span className="flex items-center gap-1">
                          {Array(5).fill(0).map((_, i) => (<span key={i} className={i < Math.floor(map.rating) ? '⭐' : '☆'}/>))}
                        </span>
                        <span className="text-sm font-medium">{map.rating}</span>
                      </div>
                      <Badge variant="outline" className="text-xs">{map.mapType}</Badge>
                      <Button className="w-full bg-gradient-to-r from-sapphire to-sapphire-dark hover:opacity-90 text-white">
                        <Zap className="h-4 w-4 mr-2"/>
                        Open Interactive Map
                      </Button>
                      <div className="flex gap-2">
                        <Button variant="outline" className="flex-1" size="sm">
                          <Download className="h-4 w-4 mr-1"/>
                          Download
                        </Button>
                        <Button variant="outline" className="flex-1" size="sm">
                          <Share2 className="h-4 w-4 mr-1"/>
                          Share
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>))}
            </div>) : (<div className="text-center py-12">
              <Map className="h-16 w-16 text-muted-foreground mx-auto mb-4 opacity-50"/>
              <p className="text-lg text-muted-foreground">No maps found matching your search.</p>
              <Button variant="outline" onClick={() => { setSearchQuery(''); setSelectedType(''); }} className="mt-4">
                Clear Filters
              </Button>
            </div>)}
        </div>
      </section>

      {/* Map Types */}
      <section className="py-20 bg-gradient-to-r from-sapphire/10 to-emerald/10">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="font-haglos text-3xl font-bold mb-12 text-center">Map Categories</h2>
          <div className="grid md:grid-cols-2 gap-6 max-w-4xl mx-auto">
            <Card className="hover:shadow-lg transition-shadow">
              <CardContent className="pt-6">
                <Layers className="h-12 w-12 text-sapphire mb-3"/>
                <h3 className="text-lg font-semibold mb-2">Layered Maps</h3>
                <p className="text-sm text-muted-foreground">Toggle multiple layers to see attractions, restaurants, transport, and more all on one map.</p>
              </CardContent>
            </Card>
            <Card className="hover:shadow-lg transition-shadow">
              <CardContent className="pt-6">
                <Navigation className="h-12 w-12 text-emerald mb-3"/>
                <h3 className="text-lg font-semibold mb-2">Route Planning</h3>
                <p className="text-sm text-muted-foreground">Create custom routes, calculate distances, and plan your daily itineraries with walking or transit times.</p>
              </CardContent>
            </Card>
            <Card className="hover:shadow-lg transition-shadow">
              <CardContent className="pt-6">
                <MapPin className="h-12 w-12 text-sapphire-light mb-3"/>
                <h3 className="text-lg font-semibold mb-2">Offline Maps</h3>
                <p className="text-sm text-muted-foreground">Download maps to use offline when traveling in areas with limited internet connectivity.</p>
              </CardContent>
            </Card>
            <Card className="hover:shadow-lg transition-shadow">
              <CardContent className="pt-6">
                <Zap className="h-12 w-12 text-emerald-light mb-3"/>
                <h3 className="text-lg font-semibold mb-2">Real-time Features</h3>
                <p className="text-sm text-muted-foreground">Live traffic, public transport schedules, and current weather information integrated into maps.</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>
    </div>);
}
