import { Navigation, MapPin, Calendar, Clock, DollarSign, CheckCircle, Zap } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { useState } from 'react';
import { Textarea } from '@/components/ui/textarea';
import { aiApi } from '@/lib/apiClient';
const templates = [
    {
        id: 'paris-3days',
        title: 'Paris Classic 3-Day Itinerary',
        destination: 'Paris, France',
        days: 3,
        description: 'The ultimate first-time Paris experience covering the Eiffel Tower, Louvre, Notre-Dame, and iconic neighborhoods.',
        difficulty: 'Beginner',
        pace: 'Relaxed',
        highlights: ['Eiffel Tower', 'Louvre Museum', 'Notre-Dame', 'Champs-Élysées', 'Latin Quarter'],
        budget: '$150-250/day',
        rating: 4.9,
        uses: 23456
    },
    {
        id: 'tokyo-7days',
        title: 'Tokyo Deep Dive 7-Day Itinerary',
        destination: 'Tokyo, Japan',
        days: 7,
        description: 'Comprehensive Tokyo experience exploring modern and traditional attractions, neighborhoods, and food culture.',
        difficulty: 'Intermediate',
        pace: 'Moderate',
        highlights: ['Senso-ji', 'Shibuya Crossing', 'Tsukiji Market', 'Meiji Shrine', 'Robot Restaurant'],
        budget: '$200-300/day',
        rating: 4.85,
        uses: 18234
    },
    {
        id: 'italy-2weeks',
        title: 'Italy Grand Tour 14-Day Itinerary',
        destination: 'Italy (Multi-city)',
        days: 14,
        description: 'Epic Italian journey through Rome, Florence, Venice, and Tuscany with time to truly explore each region.',
        difficulty: 'Intermediate',
        pace: 'Relaxed',
        highlights: ['Rome', 'Florence', 'Venice', 'Tuscany', 'Cinque Terre'],
        budget: '$120-200/day',
        rating: 4.8,
        uses: 15678
    },
    {
        id: 'bali-5days',
        title: 'Bali Beach & Culture 5-Day Itinerary',
        destination: 'Bali, Indonesia',
        days: 5,
        description: 'Balance of beach relaxation, temple exploration, and cultural immersion in Ubud and surrounding areas.',
        difficulty: 'Beginner',
        pace: 'Relaxed',
        highlights: ['Ubud Rice Terraces', 'Beach Clubs', 'Temples', 'Local Markets', 'Waterfalls'],
        budget: '$50-100/day',
        rating: 4.7,
        uses: 22345
    },
    {
        id: 'new-zealand-10days',
        title: 'New Zealand Adventure 10-Day Itinerary',
        destination: 'New Zealand (Both Islands)',
        days: 10,
        description: 'Adventure-packed journey through stunning landscapes, hiking trails, and outdoor activities.',
        difficulty: 'Advanced',
        pace: 'Fast',
        highlights: ['Milford Sound', 'Hiking', 'Adventure Sports', 'Glowworm Caves', 'Geysers'],
        budget: '$180-250/day',
        rating: 4.8,
        uses: 12456
    },
    {
        id: 'bangkok-3days',
        title: 'Bangkok Urban Explorer 3-Day Itinerary',
        destination: 'Bangkok, Thailand',
        days: 3,
        description: 'Fast-paced exploration of temples, night markets, street food, and modern Bangkok culture.',
        difficulty: 'Intermediate',
        pace: 'Fast',
        highlights: ['Grand Palace', 'Floating Markets', 'Night Markets', 'Rooftop Bars', 'Street Food'],
        budget: '$40-80/day',
        rating: 4.75,
        uses: 19876
    },
    {
        id: 'peru-10days',
        title: 'Machu Picchu & Beyond 10-Day Itinerary',
        destination: 'Peru',
        days: 10,
        description: 'Experience Machu Picchu, Sacred Valley, and Lima with trekking and cultural exploration.',
        difficulty: 'Intermediate',
        pace: 'Moderate',
        highlights: ['Machu Picchu', 'Sacred Valley', 'Inca Trail', 'Lima', 'Traditional Villages'],
        budget: '$120-180/day',
        rating: 4.82,
        uses: 14567
    },
    {
        id: 'iceland-7days',
        title: 'Iceland Ring Road 7-Day Itinerary',
        destination: 'Iceland',
        days: 7,
        description: 'Drive the famous Ring Road visiting waterfalls, glaciers, black sand beaches, and dramatic landscapes.',
        difficulty: 'Intermediate',
        pace: 'Moderate',
        highlights: ['Waterfalls', 'Glaciers', 'Hot Springs', 'Black Beaches', 'Northern Lights'],
        budget: '$250-350/day',
        rating: 4.86,
        uses: 11234
    }
];
export default function RoutePlanning() {
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedDifficulty, setSelectedDifficulty] = useState('');
    const [selectedPace, setSelectedPace] = useState('');
    const [customItinerary, setCustomItinerary] = useState('');
    const difficulties = ['Beginner', 'Intermediate', 'Advanced'];
    const paces = ['Relaxed', 'Moderate', 'Fast'];
    const filteredTemplates = templates.filter(template => {
        const matchesSearch = template.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            template.destination.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesDifficulty = !selectedDifficulty || template.difficulty === selectedDifficulty;
        const matchesPace = !selectedPace || template.pace === selectedPace;
        return matchesSearch && matchesDifficulty && matchesPace;
    });
    return (<div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="relative py-24 overflow-hidden">
        <div className="absolute inset-0 parallax-bg opacity-40"/>
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center max-w-4xl mx-auto">
            <div className="inline-flex items-center gap-2 glass rounded-full px-6 py-3 mb-8 border border-sapphire/30">
              <Navigation className="h-5 w-5 text-sapphire"/>
              <span className="text-sm font-medium bg-gradient-to-r from-sapphire-light to-emerald-light bg-clip-text text-transparent">
                Smart Itinerary Creation
              </span>
            </div>
            <h1 className="font-haglos text-3xl sm:text-5xl md:text-7xl font-bold mb-8 bg-gradient-to-r from-sapphire-light to-emerald-light bg-clip-text text-transparent">
              ROUTE PLANNING
            </h1>
            <p className="text-xl text-muted-foreground leading-relaxed mb-8">
              Create the perfect itinerary with our templates and AI-powered planning tools. 
              Plan your routes, manage time, and maximize your travel experience.
            </p>
          </div>
        </div>
      </section>

      {/* Planning Tools Overview */}
      <section className="py-20 bg-muted/30">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="font-haglos text-3xl font-bold mb-12 text-center">Route Planning Features</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card className="border-0">
              <CardContent className="pt-6">
                <MapPin className="h-12 w-12 text-sapphire mb-3"/>
                <h3 className="text-lg font-semibold mb-2">Smart Routing</h3>
                <p className="text-sm text-muted-foreground">Optimize your route based on distance and travel time between attractions.</p>
              </CardContent>
            </Card>
            <Card className="border-0">
              <CardContent className="pt-6">
                <Calendar className="h-12 w-12 text-emerald mb-3"/>
                <h3 className="text-lg font-semibold mb-2">Day-by-Day Planning</h3>
                <p className="text-sm text-muted-foreground">Break down your itinerary day by day with time allocations for each activity.</p>
              </CardContent>
            </Card>
            <Card className="border-0">
              <CardContent className="pt-6">
                <Clock className="h-12 w-12 text-sapphire-light mb-3"/>
                <h3 className="text-lg font-semibold mb-2">Time Optimization</h3>
                <p className="text-sm text-muted-foreground">Get recommendations on best times to visit attractions and avoid crowds.</p>
              </CardContent>
            </Card>
            <Card className="border-0">
              <CardContent className="pt-6">
                <DollarSign className="h-12 w-12 text-emerald-light mb-3"/>
                <h3 className="text-lg font-semibold mb-2">Budget Tracking</h3>
                <p className="text-sm text-muted-foreground">Track daily expenses and stay within your overall travel budget.</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Templates Section */}
      <section className="py-20">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="font-haglos text-3xl font-bold mb-8 text-center">Curated Itinerary Templates</h2>

          {/* Search and Filter */}
          <div className="max-w-3xl mx-auto mb-12 space-y-4">
            <div className="relative">
              <div className="absolute left-4 top-1/2 transform -translate-y-1/2">
                <Navigation className="h-5 w-5 text-muted-foreground"/>
              </div>
              <Input placeholder="Search templates by destination..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="pl-12 h-12 text-base"/>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <p className="text-sm font-medium mb-2">Difficulty Level</p>
                <div className="flex flex-wrap gap-2">
                  <Button variant={!selectedDifficulty ? 'default' : 'outline'} size="sm" onClick={() => setSelectedDifficulty('')} className={!selectedDifficulty ? 'bg-gradient-to-r from-sapphire to-emerald' : ''}>
                    All Levels
                  </Button>
                  {difficulties.map(diff => (<Button key={diff} variant={selectedDifficulty === diff ? 'default' : 'outline'} size="sm" onClick={() => setSelectedDifficulty(diff)} className={selectedDifficulty === diff ? 'bg-gradient-to-r from-sapphire to-emerald' : ''}>
                      {diff}
                    </Button>))}
                </div>
              </div>

              <div>
                <p className="text-sm font-medium mb-2">Travel Pace</p>
                <div className="flex flex-wrap gap-2">
                  <Button variant={!selectedPace ? 'default' : 'outline'} size="sm" onClick={() => setSelectedPace('')} className={!selectedPace ? 'bg-gradient-to-r from-sapphire to-emerald' : ''}>
                    All Paces
                  </Button>
                  {paces.map(pace => (<Button key={pace} variant={selectedPace === pace ? 'default' : 'outline'} size="sm" onClick={() => setSelectedPace(pace)} className={selectedPace === pace ? 'bg-gradient-to-r from-sapphire to-emerald' : ''}>
                      {pace}
                    </Button>))}
                </div>
              </div>
            </div>
          </div>

          {/* Templates Grid */}
          {filteredTemplates.length > 0 ? (<div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
              {filteredTemplates.map(template => (<Card key={template.id} className="overflow-hidden hover:shadow-lg transition-all duration-300 flex flex-col h-full">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-lg font-haglos">{template.title}</CardTitle>
                    <p className="text-sm text-muted-foreground flex items-center gap-1 mt-2">
                      <MapPin className="h-4 w-4"/>
                      {template.destination}
                    </p>
                  </CardHeader>

                  <CardContent className="flex-1 space-y-4">
                    <p className="text-sm text-muted-foreground">{template.description}</p>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm">
                      <div className="bg-muted/50 p-2 rounded">
                        <p className="text-xs text-muted-foreground">Duration</p>
                        <p className="font-semibold">{template.days} Days</p>
                      </div>
                      <div className="bg-muted/50 p-2 rounded">
                        <p className="text-xs text-muted-foreground">Budget</p>
                        <p className="font-semibold text-xs">{template.budget}</p>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className="text-xs">{template.difficulty}</Badge>
                        <Badge variant="secondary" className="text-xs">{template.pace} Pace</Badge>
                      </div>
                      <div className="flex items-center gap-1">
                        {Array(5).fill(0).map((_, i) => (<span key={i} className={i < Math.floor(template.rating) ? '⭐' : '☆'}/>))}
                        <span className="text-xs text-muted-foreground ml-1">({template.uses.toLocaleString()} used)</span>
                      </div>
                    </div>

                    <div>
                      <p className="text-xs font-medium mb-2 text-muted-foreground">Highlights</p>
                      <div className="flex flex-wrap gap-1">
                        {template.highlights.slice(0, 3).map((highlight, idx) => (<Badge key={idx} variant="secondary" className="text-xs">
                            {highlight}
                          </Badge>))}
                      </div>
                    </div>

                    <Button className="w-full bg-gradient-to-r from-sapphire to-sapphire-dark hover:opacity-90 text-white">
                      <CheckCircle className="h-4 w-4 mr-2"/>
                      Use This Template
                    </Button>
                  </CardContent>
                </Card>))}
            </div>) : (<div className="text-center py-12">
              <Navigation className="h-16 w-16 text-muted-foreground mx-auto mb-4 opacity-50"/>
              <p className="text-lg text-muted-foreground">No templates found matching your criteria.</p>
              <Button variant="outline" onClick={() => { setSearchQuery(''); setSelectedDifficulty(''); setSelectedPace(''); }} className="mt-4">
                Clear Filters
              </Button>
            </div>)}
        </div>
      </section>

      {/* Custom Itinerary Builder */}
      <section className="py-20 bg-gradient-to-r from-sapphire/10 to-emerald/10">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mx-auto">
            <h2 className="font-haglos text-3xl font-bold mb-12 text-center">Create Your Custom Itinerary</h2>
            <Card>
              <CardContent className="pt-6 space-y-4">
                <div>
                  <label className="text-sm font-medium">Your Itinerary Ideas</label>
                  <Textarea placeholder="Describe your ideal itinerary. E.g., 'I want to spend 5 days in Tokyo with focus on temples and street food, avoiding crowded areas. Moderate pace, budget-friendly.'" value={customItinerary} onChange={(e) => setCustomItinerary(e.target.value)} className="mt-2 min-h-32"/>
                </div>
                <Button className="w-full bg-gradient-to-r from-sapphire to-emerald hover:opacity-90 text-white">
                  <Zap className="h-4 w-4 mr-2"/>
                  Generate AI-Powered Itinerary
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Tips Section */}
      <section className="py-20">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="font-haglos text-3xl font-bold mb-12 text-center">Route Planning Tips</h2>
          <div className="grid md:grid-cols-3 gap-6">
            <Card>
              <CardContent className="pt-6">
                <h3 className="text-lg font-semibold mb-3">💡 Tip 1: Cluster Nearby Attractions</h3>
                <p className="text-sm text-muted-foreground">Group attractions by area to minimize travel time. Plan a neighborhood per day for efficient sightseeing.</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <h3 className="text-lg font-semibold mb-3">⏰ Tip 2: Early Planning</h3>
                <p className="text-sm text-muted-foreground">Visit popular attractions early in the day to beat crowds. Museums open at 9-10 AM, temples at 5-6 AM.</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <h3 className="text-lg font-semibold mb-3">🛫 Tip 3: Build in Buffer Time</h3>
                <p className="text-sm text-muted-foreground">Leave 20-30% of your day unplanned for spontaneous discoveries and rest breaks.</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>
    </div>);
}
