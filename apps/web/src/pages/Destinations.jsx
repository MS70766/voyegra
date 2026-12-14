import { useState } from 'react';
import { MapPin, Star, TrendingUp, Flame, Clock, DollarSign, Search } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Link } from 'react-router-dom';
export default function Destinations() {
    const [searchQuery, setSearchQuery] = useState('');
    const destinations = [
        {
            id: 'paris',
            name: 'Paris',
            country: 'France',
            rating: 4.8,
            reviews: 12450,
            bestTime: 'Apr-Jun, Sep-Oct',
            avgBudget: '$100-150/day',
            category: 'Cultural',
            description: 'The City of Light offers world-class museums, iconic landmarks, and romantic riverside walks.',
            highlights: ['Eiffel Tower', 'Louvre Museum', 'Notre-Dame', 'Montmartre']
        },
        {
            id: 'tokyo',
            name: 'Tokyo',
            country: 'Japan',
            rating: 4.9,
            reviews: 15230,
            bestTime: 'Mar-May, Sep-Nov',
            avgBudget: '$80-120/day',
            category: 'Modern & Traditional',
            description: 'A mesmerizing blend of ancient tradition and cutting-edge technology in the worlds most vibrant metropolis.',
            highlights: ['Shibuya Crossing', 'Senso-ji Temple', 'Tsukiji Market', 'Teamlab Museum']
        },
        {
            id: 'bali',
            name: 'Bali',
            country: 'Indonesia',
            rating: 4.7,
            reviews: 18900,
            bestTime: 'Apr-Oct',
            avgBudget: '$40-60/day',
            category: 'Beach & Culture',
            description: 'Tropical paradise with pristine beaches, ancient temples, and vibrant arts and dance culture.',
            highlights: ['Ubud Rice Terraces', 'Tanah Lot Temple', 'Nusa Penida Island', 'Beach Clubs']
        },
        {
            id: 'newyork',
            name: 'New York City',
            country: 'USA',
            rating: 4.6,
            reviews: 20100,
            bestTime: 'Apr-Jun, Sep-Nov',
            avgBudget: '$150-200/day',
            category: 'Urban Adventure',
            description: 'The city that never sleeps offers world-class museums, Broadway shows, and iconic neighborhoods.',
            highlights: ['Central Park', 'Statue of Liberty', 'Times Square', 'Metropolitan Museum']
        },
        {
            id: 'barcelona',
            name: 'Barcelona',
            country: 'Spain',
            rating: 4.7,
            reviews: 13200,
            bestTime: 'May-Jun, Sep-Oct',
            avgBudget: '$90-130/day',
            category: 'Beach & Architecture',
            description: 'Gaudí masterpieces meet Mediterranean beaches in this vibrant Catalan capital.',
            highlights: ['Sagrada Familia', 'Park Güell', 'Gothic Quarter', 'Montjuïc']
        },
        {
            id: 'dubai',
            name: 'Dubai',
            country: 'United Arab Emirates',
            rating: 4.5,
            reviews: 14600,
            bestTime: 'Oct-Apr',
            avgBudget: '$120-180/day',
            category: 'Luxury',
            description: 'Ultra-modern desert oasis with luxury shopping, groundbreaking architecture, and world-class hospitality.',
            highlights: ['Burj Khalifa', 'Palm Jumeirah', 'Dubai Desert Safari', 'Gold Souk']
        },
        {
            id: 'rome',
            name: 'Rome',
            country: 'Italy',
            rating: 4.8,
            reviews: 16700,
            bestTime: 'Apr-Jun, Sep-Oct',
            avgBudget: '$85-125/day',
            category: 'Historical',
            description: 'The Eternal City is a living museum with ancient ruins, Renaissance art, and incredible cuisine.',
            highlights: ['Colosseum', 'Vatican Museums', 'Roman Forum', 'Trevi Fountain']
        },
        {
            id: 'sydney',
            name: 'Sydney',
            country: 'Australia',
            rating: 4.6,
            reviews: 11400,
            bestTime: 'Sep-Nov, Mar-May',
            avgBudget: '$110-160/day',
            category: 'Beach & Urban',
            description: 'Iconic harbor city with stunning beaches, vibrant nightlife, and nearby natural wonders.',
            highlights: ['Sydney Opera House', 'Bondi Beach', 'Blue Mountains', 'Harbour Bridge']
        }
    ];
    const filtered = destinations.filter(d => d.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        d.country.toLowerCase().includes(searchQuery.toLowerCase()));
    const trendingCategories = ['Cultural', 'Beach & Culture', 'Modern & Traditional', 'Urban Adventure', 'Luxury'];
    return (<div className="min-h-screen pt-24 pb-16">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="max-w-3xl mx-auto text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold mb-4 bg-gradient-to-r from-sapphire-light to-emerald-light bg-clip-text text-transparent font-haglos">
            Explore Destinations
          </h1>
          <p className="text-xl text-muted-foreground mb-8">
            Discover 195+ incredible destinations with local insights and authentic experiences
          </p>
        </div>

        {/* Search */}
        <div className="max-w-2xl mx-auto mb-12">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-muted-foreground"/>
            <Input placeholder="Search destinations..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="pl-12 h-12 rounded-xl border-sapphire/30 glass"/>
          </div>
        </div>

        {/* Trending */}
        <div className="mb-12">
          <div className="flex items-center gap-2 mb-4">
            <Flame className="h-5 w-5 text-orange-500"/>
            <h2 className="text-lg font-semibold text-foreground">Trending Categories</h2>
          </div>
          <div className="flex flex-wrap gap-2">
            {trendingCategories.map((cat, index) => (<Badge key={index} variant="outline" className="cursor-pointer hover:bg-sapphire/10 transition-colors">
                {cat}
              </Badge>))}
          </div>
        </div>

        {/* Destinations Grid */}
        {filtered.length === 0 ? (<div className="text-center py-12">
            <p className="text-muted-foreground">No destinations found. Try a different search.</p>
          </div>) : (<div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {filtered.map((dest) => (<Link key={dest.id} to="/location">
                <Card className="glass border-sapphire/20 hover:border-sapphire/40 transition-all h-full cursor-pointer group">
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between mb-2">
                      <Badge variant="outline" className="text-xs">{dest.category}</Badge>
                      <div className="flex items-center gap-1">
                        <Star className="h-4 w-4 fill-yellow-400 text-yellow-400"/>
                        <span className="text-sm font-bold">{dest.rating}</span>
                      </div>
                    </div>
                    <CardTitle className="text-lg group-hover:text-sapphire transition-colors">{dest.name}</CardTitle>
                    <p className="text-sm text-muted-foreground flex items-center gap-1">
                      <MapPin className="h-3 w-3"/>
                      {dest.country}
                    </p>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <p className="text-sm text-muted-foreground line-clamp-2">{dest.description}</p>
                    
                    <div className="space-y-2 text-xs text-muted-foreground">
                      <div className="flex items-center gap-2">
                        <Clock className="h-3.5 w-3.5 text-sapphire"/>
                        <span>{dest.bestTime}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <DollarSign className="h-3.5 w-3.5 text-emerald"/>
                        <span>{dest.avgBudget}</span>
                      </div>
                    </div>

                    <div className="pt-2 border-t border-sapphire/20">
                      <p className="text-xs font-semibold text-sapphire mb-2">Highlights</p>
                      <div className="flex flex-wrap gap-1">
                        {dest.highlights.slice(0, 2).map((h, i) => (<Badge key={i} variant="secondary" className="text-xs">{h}</Badge>))}
                      </div>
                    </div>

                    <div className="text-xs text-muted-foreground">
                      {dest.reviews.toLocaleString()} reviews
                    </div>
                  </CardContent>
                </Card>
              </Link>))}
          </div>)}

        {/* Info Section */}
        <div className="mt-16 max-w-4xl mx-auto">
          <h2 className="text-2xl font-bold mb-8 text-center">How to Choose Your Destination</h2>
          <div className="grid md:grid-cols-3 gap-6">
            <Card className="glass border-sapphire/20">
              <CardContent className="p-6">
                <div className="w-10 h-10 bg-sapphire/20 rounded-lg flex items-center justify-center mb-4">
                  <TrendingUp className="h-5 w-5 text-sapphire"/>
                </div>
                <h3 className="font-semibold mb-2">By Popularity</h3>
                <p className="text-sm text-muted-foreground">
                  See what travelers are most interested in right now with our trending destinations feature.
                </p>
              </CardContent>
            </Card>

            <Card className="glass border-emerald/20">
              <CardContent className="p-6">
                <div className="w-10 h-10 bg-emerald/20 rounded-lg flex items-center justify-center mb-4">
                  <Clock className="h-5 w-5 text-emerald"/>
                </div>
                <h3 className="font-semibold mb-2">By Season</h3>
                <p className="text-sm text-muted-foreground">
                  Find the best time to visit any destination with our seasonal guides and weather forecasts.
                </p>
              </CardContent>
            </Card>

            <Card className="glass border-sapphire/20">
              <CardContent className="p-6">
                <div className="w-10 h-10 bg-sapphire/20 rounded-lg flex items-center justify-center mb-4">
                  <DollarSign className="h-5 w-5 text-sapphire"/>
                </div>
                <h3 className="font-semibold mb-2">By Budget</h3>
                <p className="text-sm text-muted-foreground">
                  Filter destinations by your budget and find amazing experiences at every price point.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* CTA */}
        <div className="mt-16 text-center">
          <h2 className="text-3xl font-bold mb-4">Ready to Plan Your Journey?</h2>
          <p className="text-muted-foreground mb-8">
            Get AI-powered recommendations tailored to your preferences, budget, and travel style.
          </p>
          <Link to="/ai-recommendations">
            <Button className="bg-gradient-to-r from-sapphire to-emerald hover:from-sapphire-dark hover:to-emerald-dark text-white rounded-xl px-8 cursor-pointer">
              Get Personalized Recommendations
            </Button>
          </Link>
        </div>
      </div>
    </div>);
}
