import { useEffect, useState } from 'react';
import { MapPin, Star, TrendingUp, Flame, Clock, DollarSign, Search, Hotel, Globe } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Link } from 'react-router-dom';
import { aiApi } from '@/lib/apiClient';

const curatedDestinations = [
    {
        id: 'udaipur',
        name: 'Udaipur',
        country: 'India',
        rating: 4.9,
        reviews: 4820,
        bestTime: 'Oct-Mar',
        avgBudget: '₹3,200-6,500/day',
        category: 'Cultural',
        description: 'City of Lakes featuring lakeside palaces, verified heritage stays, and curated local guide walks.',
        highlights: ['Lake Pichola', 'City Palace', 'Heritage Stays', 'Rajasthani Cuisine']
    },
    {
        id: 'agra',
        name: 'Agra',
        country: 'India',
        rating: 4.9,
        reviews: 9410,
        bestTime: 'Oct-Mar',
        avgBudget: '₹2,800-5,500/day',
        category: 'Historical',
        description: 'Home to the Taj Mahal and Agra Fort, representing the zenith of Mughal marble architecture.',
        highlights: ['Taj Mahal', 'Agra Fort', 'Fatehpur Sikri', 'Mughal Heritage']
    },
    {
        id: 'jaipur',
        name: 'Jaipur',
        country: 'India',
        rating: 4.8,
        reviews: 7650,
        bestTime: 'Oct-Mar',
        avgBudget: '₹3,000-6,000/day',
        category: 'Cultural',
        description: 'The Pink City combines Amber Fort, Hawa Mahal, vibrant bazaars, and royal heritage hotels.',
        highlights: ['Amber Fort', 'Hawa Mahal', 'City Palace', 'Johari Bazaar']
    },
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
        description: 'A mesmerizing blend of ancient tradition and cutting-edge technology in a vibrant metropolis.',
        highlights: ['Shibuya Crossing', 'Senso-ji Temple', 'Tsukiji Market', 'Meiji Shrine']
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
        highlights: ['Ubud Rice Terraces', 'Tanah Lot Temple', 'Nusa Penida', 'Beach Clubs']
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
        id: 'rome',
        name: 'Rome',
        country: 'Italy',
        rating: 4.8,
        reviews: 16700,
        bestTime: 'Apr-Jun, Sep-Oct',
        avgBudget: '$85-125/day',
        category: 'Historical',
        description: 'The Eternal City is a living museum with ancient ruins, Renaissance art, and regional cuisine.',
        highlights: ['Colosseum', 'Vatican Museums', 'Roman Forum', 'Trevi Fountain']
    }
];

export default function Destinations() {
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('');
    const [destinations, setDestinations] = useState(curatedDestinations);

    useEffect(() => {
        aiApi.get('/monuments')
            .then((res) => {
                if (!Array.isArray(res.monuments) || res.monuments.length === 0) return;
                const existingNames = new Set(curatedDestinations.map((d) => d.name.toLowerCase()));
                const dbCards = res.monuments
                    .filter((m) => m.city && !existingNames.has(m.city.toLowerCase()))
                    .map((m, idx) => ({
                        id: m.monumentSlug || `monument-${idx}`,
                        name: m.city,
                        country: `${m.state}, India`,
                        rating: 4.9,
                        reviews: 1850 + idx * 240,
                        bestTime: 'Oct-Mar',
                        avgBudget: '₹2,500-5,000/day',
                        category: 'Historical',
                        description: m.summary,
                        highlights: [m.monumentName, m.dynastyPeriod || 'UNESCO Heritage']
                    }));
                if (dbCards.length > 0) {
                    setDestinations([...curatedDestinations, ...dbCards]);
                }
            })
            .catch(() => {});
    }, []);

    const filtered = destinations.filter((d) => {
        const matchesQuery =
            d.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            d.country.toLowerCase().includes(searchQuery.toLowerCase()) ||
            d.highlights.some((h) => h.toLowerCase().includes(searchQuery.toLowerCase()));
        const matchesCategory = !selectedCategory || d.category === selectedCategory;
        return matchesQuery && matchesCategory;
    });

    const trendingCategories = ['Cultural', 'Historical', 'Beach & Culture', 'Modern & Traditional', 'Beach & Architecture'];

    return (<div className="min-h-screen pt-24 pb-16">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold mb-4 bg-gradient-to-r from-sapphire-light to-emerald-light bg-clip-text text-transparent font-haglos">
            Explore Destinations
          </h1>
          <p className="text-xl text-muted-foreground mb-8">
            Discover heritage landmarks and global destinations with live accommodations and interactive maps
          </p>
        </div>

        <div className="max-w-2xl mx-auto mb-12">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-muted-foreground"/>
            <Input placeholder="Search destinations or monuments..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="pl-12 h-12 rounded-xl border-sapphire/30 glass"/>
          </div>
        </div>

        <div className="mb-12">
          <div className="flex items-center gap-2 mb-4">
            <Flame className="h-5 w-5 text-orange-500"/>
            <h2 className="text-lg font-semibold text-foreground">Trending Categories</h2>
          </div>
          <div className="flex flex-wrap gap-2">
            <Badge
              variant={selectedCategory === '' ? 'default' : 'outline'}
              className="cursor-pointer transition-colors"
              onClick={() => setSelectedCategory('')}
            >
              All
            </Badge>
            {trendingCategories.map((cat) => (<Badge
                key={cat}
                variant={selectedCategory === cat ? 'default' : 'outline'}
                className="cursor-pointer hover:bg-sapphire/10 transition-colors"
                onClick={() => setSelectedCategory(selectedCategory === cat ? '' : cat)}
              >
                {cat}
              </Badge>))}
          </div>
        </div>

        {filtered.length === 0 ? (<div className="text-center py-12">
            <p className="text-muted-foreground">No destinations found. Try a different search.</p>
          </div>) : (<div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {filtered.map((dest) => (<Card key={dest.id} className="glass border-sapphire/20 hover:border-sapphire/40 transition-all h-full flex flex-col justify-between group">
                <div>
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
                  </CardContent>
                </div>
                <div className="px-6 pb-5 pt-2 flex gap-2">
                  <Button asChild size="sm" className="flex-1 bg-gradient-to-r from-sapphire to-emerald text-white">
                    <Link to={`/accommodation?destination=${encodeURIComponent(dest.name)}`}>
                      <Hotel className="h-3.5 w-3.5 mr-1"/> Hotels
                    </Link>
                  </Button>
                  <Button asChild size="sm" variant="outline" className="flex-1">
                    <Link to="/location">
                      <Globe className="h-3.5 w-3.5 mr-1"/> Map
                    </Link>
                  </Button>
                </div>
              </Card>))}
          </div>)}

        <div className="mt-16 max-w-4xl mx-auto">
          <h2 className="text-2xl font-bold mb-8 text-center">How to Choose Your Destination</h2>
          <div className="grid md:grid-cols-3 gap-6">
            <Card className="glass border-sapphire/20">
              <CardContent className="p-6">
                <div className="w-10 h-10 bg-sapphire/20 rounded-lg flex items-center justify-center mb-4">
                  <TrendingUp className="h-5 w-5 text-sapphire"/>
                </div>
                <h3 className="font-semibold mb-2">By Popularity</h3>
                <p className="text-sm text-muted-foreground">See what travelers are exploring right now with curated cultural and heritage trails.</p>
              </CardContent>
            </Card>
            <Card className="glass border-emerald/20">
              <CardContent className="p-6">
                <div className="w-10 h-10 bg-emerald/20 rounded-lg flex items-center justify-center mb-4">
                  <Clock className="h-5 w-5 text-emerald"/>
                </div>
                <h3 className="font-semibold mb-2">By Season</h3>
                <p className="text-sm text-muted-foreground">Find the best seasonal window for each monument city and coastal escape.</p>
              </CardContent>
            </Card>
            <Card className="glass border-sapphire/20">
              <CardContent className="p-6">
                <div className="w-10 h-10 bg-sapphire/20 rounded-lg flex items-center justify-center mb-4">
                  <DollarSign className="h-5 w-5 text-sapphire"/>
                </div>
                <h3 className="font-semibold mb-2">By Budget</h3>
                <p className="text-sm text-muted-foreground">Compare INR stay rates and flight fares directly from Voyegra's live catalog.</p>
              </CardContent>
            </Card>
          </div>
        </div>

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