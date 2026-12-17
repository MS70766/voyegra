import { Camera, Play, Eye, MapPin, Clock, Users, Star, Zap } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { useState } from 'react';
const tours = [
    {
        id: 'eiffel-360',
        title: 'Eiffel Tower 360° Experience',
        destination: 'Paris',
        country: 'France',
        description: 'Immersive 360° virtual tour of the iconic Eiffel Tower with night and day views, multiple viewing levels, and historical information.',
        duration: '45 mins',
        views: 234567,
        rating: 4.9,
        resolution: '8K',
        category: 'Landmarks',
        highlights: ['Multi-level views', 'Day & Night modes', 'Historical commentary', 'Interactive hotspots'],
        featured: true
    },
    {
        id: 'louvre-walkthrough',
        title: 'Louvre Museum Full Walkthrough',
        destination: 'Paris',
        country: 'France',
        description: 'Complete 360° virtual tour of the Louvre Museum, including the Mona Lisa gallery, Egyptian antiquities, and the glass pyramid.',
        duration: '120 mins',
        views: 189456,
        rating: 4.8,
        resolution: '8K',
        category: 'Museums',
        highlights: ['All galleries', 'Mona Lisa room', 'Ancient artifacts', 'Expert narration'],
        featured: true
    },
    {
        id: 'colosseum-rome',
        title: 'Ancient Rome Colosseum Tour',
        destination: 'Rome',
        country: 'Italy',
        description: 'Immersive 360° tour of the historic Colosseum with reconstruction views showing how it looked in ancient times.',
        duration: '60 mins',
        views: 156234,
        rating: 4.7,
        resolution: '8K',
        category: 'Historical',
        highlights: ['Historical reconstruction', 'Ancient layout', 'Arena exploration', 'Underground chambers'],
        featured: true
    },
    {
        id: 'great-wall-china',
        title: 'Great Wall of China Trek',
        destination: 'Beijing',
        country: 'China',
        description: 'Walk along the Great Wall with stunning views of mountains and countryside. Experience the wall through different seasons.',
        duration: '90 mins',
        views: 198765,
        rating: 4.85,
        resolution: '8K',
        category: 'Nature',
        highlights: ['Scenic vistas', 'Season variations', 'Historical facts', 'Multiple sections'],
        featured: true
    },
    {
        id: 'angkor-temples',
        title: 'Angkor Wat Temple Complex',
        destination: 'Siem Reap',
        country: 'Cambodia',
        description: 'Comprehensive 360° tour of Angkor Wat with sunrise views, intricate carvings, and surrounding temple complexes.',
        duration: '100 mins',
        views: 145789,
        rating: 4.8,
        resolution: '4K',
        category: 'Temples',
        highlights: ['Sunrise experience', 'Temple details', 'Complex layout', 'Ancient carvings'],
        featured: false
    },
    {
        id: 'machu-picchu',
        title: 'Machu Picchu Mountain Sanctuary',
        destination: 'Cusco',
        country: 'Peru',
        description: 'Breathtaking 360° tour of Machu Picchu with aerial views, intricate stone structures, and the surrounding cloud forest.',
        duration: '75 mins',
        views: 267890,
        rating: 4.9,
        resolution: '8K',
        category: 'Nature',
        highlights: ['Aerial views', 'Stone structures', 'Cloud forests', 'Inca heritage'],
        featured: true
    },
    {
        id: 'taj-mahal-inside',
        title: 'Taj Mahal Interior & Exterior',
        destination: 'Agra',
        country: 'India',
        description: 'Complete 360° tour of the Taj Mahal including interior chambers, beautiful gardens, and sunset views over the monument.',
        duration: '65 mins',
        views: 312456,
        rating: 4.85,
        resolution: '8K',
        category: 'Monuments',
        highlights: ['Interior chambers', 'Marble details', 'Garden views', 'Sunset experience'],
        featured: true
    },
    {
        id: 'vatican-basilica',
        title: 'St. Peter\'s Basilica Complete Tour',
        destination: 'Vatican City',
        country: 'Vatican',
        description: 'Immersive 360° tour of St. Peter\'s Basilica including the dome, altar, and surrounding crypts with expert religious commentary.',
        duration: '85 mins',
        views: 198234,
        rating: 4.8,
        resolution: '8K',
        category: 'Religious Sites',
        highlights: ['Basilica dome', 'Main altar', 'Crypts', 'Architectural details'],
        featured: false
    }
];
export default function VirtualTours() {
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('');
    const [showFeatured, setShowFeatured] = useState(false);
    const allCategories = Array.from(new Set(tours.map(t => t.category)));
    const filteredTours = tours.filter(tour => {
        const matchesSearch = tour.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            tour.destination.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesCategory = !selectedCategory || tour.category === selectedCategory;
        const matchesFeatured = !showFeatured || tour.featured;
        return matchesSearch && matchesCategory && matchesFeatured;
    });
    return (<div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="relative py-24 overflow-hidden">
        <div className="absolute inset-0 parallax-bg opacity-40"/>
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center max-w-4xl mx-auto">
            <div className="inline-flex items-center gap-2 glass rounded-full px-6 py-3 mb-8 border border-sapphire/30">
              <Camera className="h-5 w-5 text-sapphire"/>
              <span className="text-sm font-medium bg-gradient-to-r from-sapphire-light to-emerald-light bg-clip-text text-transparent">
                Immersive 360° Experiences
              </span>
            </div>
            <h1 className="font-haglos text-3xl sm:text-5xl md:text-7xl font-bold mb-8 bg-gradient-to-r from-sapphire-light to-emerald-light bg-clip-text text-transparent">
              VIRTUAL TOURS
            </h1>
            <p className="text-xl text-muted-foreground leading-relaxed mb-8">
              Explore the world's most iconic destinations through immersive 360° virtual tours. 
              Experience landmarks, museums, and natural wonders from the comfort of your home.
            </p>
          </div>
        </div>
      </section>

      {/* Search and Filter Section */}
      <section className="py-12 bg-muted/30">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="space-y-6">
            <div className="relative">
              <div className="absolute left-4 top-1/2 transform -translate-y-1/2">
                <Camera className="h-5 w-5 text-muted-foreground"/>
              </div>
              <Input placeholder="Search tours by destination, landmark..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="pl-12 h-12 text-base"/>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Button variant={!selectedCategory ? 'default' : 'outline'} size="sm" onClick={() => setSelectedCategory('')} className={!selectedCategory ? 'bg-gradient-to-r from-sapphire to-emerald' : ''}>
                All Categories
              </Button>
              {allCategories.map(category => (<Button key={category} variant={selectedCategory === category ? 'default' : 'outline'} size="sm" onClick={() => setSelectedCategory(category)} className={selectedCategory === category ? 'bg-gradient-to-r from-sapphire to-emerald' : ''}>
                  {category}
                </Button>))}
              <div className="ml-auto">
                <Button variant={showFeatured ? 'default' : 'outline'} size="sm" onClick={() => setShowFeatured(!showFeatured)} className={showFeatured ? 'bg-gradient-to-r from-sapphire to-emerald' : ''}>
                  <Zap className="h-4 w-4 mr-2"/>
                  Featured
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Tours Grid */}
      <section className="py-20">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          {filteredTours.length > 0 ? (<div className="grid md:grid-cols-2 gap-8">
              {filteredTours.map((tour) => (<Card key={tour.id} className="overflow-hidden hover:shadow-xl transition-all duration-300 flex flex-col h-full">
                  <div className="relative bg-gradient-to-br from-sapphire/20 to-emerald/20 h-48 flex items-center justify-center group">
                    {tour.featured && (<Badge className="absolute top-4 right-4 z-10 bg-gradient-to-r from-sapphire to-emerald">
                        <Zap className="h-3 w-3 mr-1"/>
                        Featured
                      </Badge>)}
                    <div className="absolute inset-0 flex items-center justify-center group-hover:scale-110 transition-transform">
                      <Play className="h-16 w-16 text-white opacity-70 group-hover:opacity-100 transition-opacity"/>
                    </div>
                  </div>

                  <CardHeader>
                    <div className="space-y-2">
                      <CardTitle className="text-xl font-haglos">{tour.title}</CardTitle>
                      <p className="text-sm text-muted-foreground flex items-center gap-1">
                        <MapPin className="h-4 w-4"/>
                        {tour.destination}, {tour.country}
                      </p>
                    </div>
                  </CardHeader>

                  <CardContent className="flex-1 flex flex-col justify-between space-y-4">
                    <div className="space-y-4">
                      <p className="text-sm text-muted-foreground leading-relaxed">{tour.description}</p>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                        <div className="flex items-center gap-2 bg-muted/50 p-2 rounded">
                          <Clock className="h-4 w-4 text-muted-foreground"/>
                          <div>
                            <p className="text-xs text-muted-foreground">Duration</p>
                            <p className="font-medium text-sm">{tour.duration}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 bg-muted/50 p-2 rounded">
                          <Eye className="h-4 w-4 text-muted-foreground"/>
                          <div>
                            <p className="text-xs text-muted-foreground">Views</p>
                            <p className="font-medium text-sm">{(tour.views / 1000).toFixed(0)}K</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 bg-muted/50 p-2 rounded">
                          <Zap className="h-4 w-4 text-muted-foreground"/>
                          <div>
                            <p className="text-xs text-muted-foreground">Resolution</p>
                            <p className="font-medium text-sm">{tour.resolution}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 bg-muted/50 p-2 rounded">
                          <Star className="h-4 w-4 fill-yellow-400 text-yellow-400"/>
                          <div>
                            <p className="text-xs text-muted-foreground">Rating</p>
                            <p className="font-medium text-sm">{tour.rating}</p>
                          </div>
                        </div>
                      </div>

                      <div>
                        <p className="text-xs font-medium mb-2 text-muted-foreground">Highlights</p>
                        <div className="flex flex-wrap gap-1">
                          {tour.highlights.map((highlight, idx) => (<Badge key={idx} variant="secondary" className="text-xs">
                              {highlight}
                            </Badge>))}
                        </div>
                      </div>
                    </div>

                    <div className="pt-4 border-t space-y-2">
                      <Badge variant="outline" className="text-xs">{tour.category}</Badge>
                      <Button className="w-full bg-gradient-to-r from-sapphire to-sapphire-dark hover:opacity-90 text-white">
                        <Play className="h-4 w-4 mr-2"/>
                        Start Virtual Tour
                      </Button>
                    </div>
                  </CardContent>
                </Card>))}
            </div>) : (<div className="text-center py-12">
              <Camera className="h-16 w-16 text-muted-foreground mx-auto mb-4 opacity-50"/>
              <p className="text-lg text-muted-foreground">No tours found matching your search.</p>
              <Button variant="outline" onClick={() => { setSearchQuery(''); setSelectedCategory(''); setShowFeatured(false); }} className="mt-4">
                Clear Filters
              </Button>
            </div>)}
        </div>
      </section>

      {/* Info Section */}
      <section className="py-20 bg-gradient-to-r from-sapphire/10 to-emerald/10">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-3 gap-8">
            <Card className="border-0">
              <CardContent className="pt-6">
                <Camera className="h-12 w-12 text-sapphire mb-4"/>
                <h3 className="text-lg font-semibold mb-2">High-Quality 360°</h3>
                <p className="text-sm text-muted-foreground">
                  Professional 4K to 8K resolution tours for the most immersive experience possible.
                </p>
              </CardContent>
            </Card>
            <Card className="border-0">
              <CardContent className="pt-6">
                <Users className="h-12 w-12 text-emerald mb-4"/>
                <h3 className="text-lg font-semibold mb-2">Expert Guided</h3>
                <p className="text-sm text-muted-foreground">
                  Learn from expert guides with detailed commentary on history and culture.
                </p>
              </CardContent>
            </Card>
            <Card className="border-0">
              <CardContent className="pt-6">
                <Zap className="h-12 w-12 text-sapphire-light mb-4"/>
                <h3 className="text-lg font-semibold mb-2">Interactive Hotspots</h3>
                <p className="text-sm text-muted-foreground">
                  Click on points of interest to learn more details about specific landmarks.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>
    </div>);
}
