import { BookOpen, Download, Globe, MapPin, Star, Clock, Users } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { useState } from 'react';
const brochures = [
    {
        id: 'paris-guide',
        title: 'Paris: City of Light Guide',
        destination: 'Paris',
        country: 'France',
        description: 'Complete travel guide to Paris featuring iconic landmarks, local restaurants, museums, and hidden gems off the beaten path.',
        pages: 48,
        language: 'English',
        fileSize: '12.5 MB',
        rating: 4.9,
        downloads: 15234,
        categories: ['Cultural', 'City Guide', 'Museums'],
        highlights: ['Eiffel Tower', 'Louvre', 'Seine River', 'French Cuisine', 'Art Districts'],
        updatedDate: '2024-01-15'
    },
    {
        id: 'bali-exploration',
        title: 'Bali Travel Handbook',
        destination: 'Bali',
        country: 'Indonesia',
        description: 'Detailed guide to Bali with information about beaches, temples, rice terraces, nightlife, and local culture.',
        pages: 56,
        language: 'English',
        fileSize: '14.2 MB',
        rating: 4.8,
        downloads: 18456,
        categories: ['Beach', 'Culture', 'Adventure'],
        highlights: ['Beaches', 'Temples', 'Ubud', 'Watersports', 'Local Markets'],
        updatedDate: '2024-01-20'
    },
    {
        id: 'tokyo-explorer',
        title: 'Tokyo Explorer\'s Handbook',
        destination: 'Tokyo',
        country: 'Japan',
        description: 'Comprehensive guide to Tokyo covering neighborhoods, transportation, dining, shopping, and entertainment districts.',
        pages: 52,
        language: 'English',
        fileSize: '13.8 MB',
        rating: 4.85,
        downloads: 12567,
        categories: ['Modern City', 'Technology', 'Culture'],
        highlights: ['Shibuya', 'Senso-ji', 'Tech Districts', 'Food Scene', 'Traditional Culture'],
        updatedDate: '2024-01-10'
    },
    {
        id: 'italy-classic',
        title: 'Italy Classic Tour Guide',
        destination: 'Rome & Beyond',
        country: 'Italy',
        description: 'Extensive guide covering Rome, Florence, Venice, and Tuscany with historical information and travel tips.',
        pages: 64,
        language: 'English',
        fileSize: '16.5 MB',
        rating: 4.9,
        downloads: 21340,
        categories: ['History', 'Art', 'Food'],
        highlights: ['Rome', 'Florence', 'Venice', 'Tuscany', 'Ancient Ruins'],
        updatedDate: '2024-01-12'
    },
    {
        id: 'newzealand-adventure',
        title: 'New Zealand Adventure Guide',
        destination: 'New Zealand',
        country: 'New Zealand',
        description: 'Adventure-focused guide featuring hiking trails, outdoor activities, national parks, and scenic drives.',
        pages: 72,
        language: 'English',
        fileSize: '18.2 MB',
        rating: 4.7,
        downloads: 10234,
        categories: ['Adventure', 'Nature', 'Outdoor'],
        highlights: ['Milford Sound', 'Hiking', 'Adventure Sports', 'National Parks', 'Scenic Routes'],
        updatedDate: '2024-01-18'
    },
    {
        id: 'dubai-luxury',
        title: 'Dubai Luxury Travel Guide',
        destination: 'Dubai',
        country: 'UAE',
        description: 'Premium guide to Dubai featuring luxury shopping, fine dining, entertainment, and world-class resorts.',
        pages: 44,
        language: 'English',
        fileSize: '11.3 MB',
        rating: 4.6,
        downloads: 8945,
        categories: ['Luxury', 'Shopping', 'Entertainment'],
        highlights: ['Burj Khalifa', 'Gold Souk', 'Desert Safari', 'Luxury Hotels', 'Shopping Districts'],
        updatedDate: '2024-01-22'
    }
];
export default function TravelBrochures() {
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('');
    const allCategories = Array.from(new Set(brochures.flatMap(b => b.categories)));
    const filteredBrochures = brochures.filter(brochure => {
        const matchesSearch = brochure.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            brochure.destination.toLowerCase().includes(searchQuery.toLowerCase()) ||
            brochure.country.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesCategory = !selectedCategory || brochure.categories.includes(selectedCategory);
        return matchesSearch && matchesCategory;
    });
    return (<div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="relative py-24 overflow-hidden">
        <div className="absolute inset-0 parallax-bg opacity-40"/>
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center max-w-4xl mx-auto">
            <div className="inline-flex items-center gap-2 glass rounded-full px-6 py-3 mb-8 border border-sapphire/30">
              <BookOpen className="h-5 w-5 text-sapphire"/>
              <span className="text-sm font-medium bg-gradient-to-r from-sapphire-light to-emerald-light bg-clip-text text-transparent">
                Comprehensive Travel Guides
              </span>
            </div>
            <h1 className="font-haglos text-3xl sm:text-5xl md:text-7xl font-bold mb-8 bg-gradient-to-r from-sapphire-light to-emerald-light bg-clip-text text-transparent">
              TRAVEL BROCHURES
            </h1>
            <p className="text-xl text-muted-foreground leading-relaxed mb-8">
              Download detailed travel guides and brochures for your next destination. 
              Packed with insider tips, local insights, and practical travel information.
            </p>
          </div>
        </div>
      </section>

      {/* Search and Filter Section */}
      <section className="py-12 bg-muted/30">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="space-y-6">
            {/* Search Bar */}
            <div className="relative">
              <div className="absolute left-4 top-1/2 transform -translate-y-1/2">
                <Globe className="h-5 w-5 text-muted-foreground"/>
              </div>
              <Input placeholder="Search destinations, countries, or guides..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="pl-12 h-12 text-base"/>
            </div>

            {/* Category Filter */}
            <div className="space-y-2">
              <p className="text-sm font-medium">Filter by Category</p>
              <div className="flex flex-wrap gap-2">
                <Button variant={!selectedCategory ? 'default' : 'outline'} size="sm" onClick={() => setSelectedCategory('')} className={!selectedCategory ? 'bg-gradient-to-r from-sapphire to-emerald' : ''}>
                  All Categories
                </Button>
                {allCategories.map(category => (<Button key={category} variant={selectedCategory === category ? 'default' : 'outline'} size="sm" onClick={() => setSelectedCategory(category)} className={selectedCategory === category ? 'bg-gradient-to-r from-sapphire to-emerald' : ''}>
                    {category}
                  </Button>))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Brochures Grid */}
      <section className="py-20">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          {filteredBrochures.length > 0 ? (<div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {filteredBrochures.map((brochure) => (<Card key={brochure.id} className="overflow-hidden hover:shadow-xl transition-all duration-300 flex flex-col h-full">
                  <CardHeader className="bg-gradient-to-r from-sapphire/10 to-emerald/10">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1">
                        <CardTitle className="text-xl font-haglos mb-2">{brochure.title}</CardTitle>
                        <p className="text-sm text-muted-foreground flex items-center gap-1">
                          <MapPin className="h-4 w-4"/>
                          {brochure.destination}, {brochure.country}
                        </p>
                      </div>
                      <div className="flex items-center gap-1 bg-yellow-50 dark:bg-yellow-900/20 px-3 py-1 rounded-full">
                        <Star className="h-4 w-4 fill-yellow-400 text-yellow-400"/>
                        <span className="text-sm font-semibold">{brochure.rating}</span>
                      </div>
                    </div>
                  </CardHeader>

                  <CardContent className="flex-1 flex flex-col justify-between">
                    <div className="space-y-4">
                      <p className="text-sm text-muted-foreground leading-relaxed">{brochure.description}</p>

                      <div className="space-y-2">
                        <div className="flex items-center justify-between text-sm">
                          <span className="flex items-center gap-1 text-muted-foreground">
                            <BookOpen className="h-4 w-4"/>
                            Pages:
                          </span>
                          <span className="font-medium">{brochure.pages}</span>
                        </div>
                        <div className="flex items-center justify-between text-sm">
                          <span className="flex items-center gap-1 text-muted-foreground">
                            <Clock className="h-4 w-4"/>
                            Updated:
                          </span>
                          <span className="font-medium">{new Date(brochure.updatedDate).toLocaleDateString()}</span>
                        </div>
                        <div className="flex items-center justify-between text-sm">
                          <span className="flex items-center gap-1 text-muted-foreground">
                            <Users className="h-4 w-4"/>
                            Downloads:
                          </span>
                          <span className="font-medium">{brochure.downloads.toLocaleString()}</span>
                        </div>
                      </div>

                      <div>
                        <p className="text-xs font-medium mb-2 text-muted-foreground">Highlights</p>
                        <div className="flex flex-wrap gap-1">
                          {brochure.highlights.slice(0, 4).map((highlight, idx) => (<Badge key={idx} variant="secondary" className="text-xs">
                              {highlight}
                            </Badge>))}
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-1">
                        {brochure.categories.map((category, idx) => (<Badge key={idx} variant="outline" className="text-xs">
                            {category}
                          </Badge>))}
                      </div>
                    </div>

                    <div className="pt-4 space-y-2 border-t">
                      <div className="text-xs text-muted-foreground flex items-center justify-between">
                        <span>{brochure.language}</span>
                        <span>{brochure.fileSize}</span>
                      </div>
                      <Button className="w-full bg-gradient-to-r from-emerald to-emerald-dark hover:opacity-90 text-white">
                        <Download className="h-4 w-4 mr-2"/>
                        Download Guide
                      </Button>
                    </div>
                  </CardContent>
                </Card>))}
            </div>) : (<div className="text-center py-12">
              <BookOpen className="h-16 w-16 text-muted-foreground mx-auto mb-4 opacity-50"/>
              <p className="text-lg text-muted-foreground">No brochures found matching your criteria.</p>
              <Button variant="outline" onClick={() => { setSearchQuery(''); setSelectedCategory(''); }} className="mt-4">
                Clear Filters
              </Button>
            </div>)}
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-sapphire/10 to-emerald/10">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mx-auto text-center">
            <h2 className="font-haglos text-4xl font-bold mb-6">Can't Find What You're Looking For?</h2>
            <p className="text-lg text-muted-foreground mb-8">
              We're constantly adding new destination guides. Request a brochure for your dream destination.
            </p>
            <Button className="bg-gradient-to-r from-sapphire to-sapphire-dark hover:opacity-90 text-white">
              Request a Custom Brochure
            </Button>
          </div>
        </div>
      </section>
    </div>);
}
