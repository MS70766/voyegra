import { Lightbulb, MapPin, Users, Award, Clock, Heart, MessageCircle } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { useState } from 'react';
const tips = [
    {
        id: 'paris-budget',
        title: 'Budget Travel in Paris: Eat Like a Local',
        destination: 'Paris, France',
        expert: 'Sophie Martin',
        expertise: 'Paris Local Guide, 15 years',
        description: 'Discover hidden restaurants and bistros where Parisians eat, avoiding tourist traps and saving 50% on dining costs.',
        content: 'Visit local markets like Marché Bastille instead of restaurants. Grab fresh bread, cheese, and wine for picnics. Use the Metro extensively - it\'s efficient and cheap. Stay in the 11th or 20th arrondissements for authentic vibes.',
        category: 'Food & Dining',
        difficulty: 'Beginner',
        readTime: 5,
        likes: 2345,
        helpful: 892,
        date: '2024-01-20'
    },
    {
        id: 'tokyo-safety',
        title: 'Tokyo Solo Travel Safety Tips',
        destination: 'Tokyo, Japan',
        expert: 'Hiroshi Tanaka',
        expertise: 'Solo Travel Expert, 12 years',
        description: 'Essential safety tips for solo travelers in Tokyo including navigating the city, avoiding scams, and cultural etiquette.',
        content: 'Tokyo is extremely safe. Learn basic Japanese phrases. Keep emergency numbers saved. Use IC cards for transport. Stay hydrated and watch for earthquakes. Respect queues and be quiet on trains.',
        category: 'Safety & Culture',
        difficulty: 'Beginner',
        readTime: 7,
        likes: 3456,
        helpful: 1234,
        date: '2024-01-18'
    },
    {
        id: 'bali-hidden-gems',
        title: 'Bali Beyond Beaches: Hidden Gem Locations',
        destination: 'Bali, Indonesia',
        expert: 'Wayan Sujarta',
        expertise: 'Bali Cultural Tour Guide, 18 years',
        description: 'Explore lesser-known temples, villages, and natural attractions in Bali away from the crowded tourist hotspots.',
        content: 'Visit Lempuyang Temple in the morning for fewer crowds. Explore Manggisari village for authentic culture. Trek to Tegenungan Waterfall. Visit local rice paddies near Ubud. Take cooking classes from locals.',
        category: 'Destinations',
        difficulty: 'Intermediate',
        readTime: 8,
        likes: 2876,
        helpful: 945,
        date: '2024-01-15'
    },
    {
        id: 'hiking-preparation',
        title: 'Physical Preparation for Adventure Travel',
        destination: 'Mountain Destinations',
        expert: 'Dr. Elena Rossi',
        expertise: 'Adventure Medicine Specialist, 10 years',
        description: 'Training programs and health tips for preparing your body for hiking, trekking, and high-altitude travel.',
        content: 'Start training 2-3 months before. Mix cardio and strength training. Practice with a weighted backpack. Improve flexibility. Get proper health checkups. Train with altitude if possible. Practice endurance hiking.',
        category: 'Health & Safety',
        difficulty: 'Intermediate',
        readTime: 10,
        likes: 4567,
        helpful: 1876,
        date: '2024-01-12'
    },
    {
        id: 'photography-tips',
        title: 'Travel Photography: Capture Perfect Shots',
        destination: 'Any Destination',
        expert: 'Marco Russo',
        expertise: 'Travel Photographer, 20 years',
        description: 'Professional photography tips for capturing stunning travel photos without expensive equipment.',
        content: 'Use natural light wisely - shoot during golden hours. Research locations beforehand. Respect local cultures before photographing. Use smartphone in pro mode. Compose with rules of thirds. Tell stories with your images.',
        category: 'Photography',
        difficulty: 'Intermediate',
        readTime: 9,
        likes: 5678,
        helpful: 2145,
        date: '2024-01-10'
    },
    {
        id: 'packing-light',
        title: 'The Art of Packing Light for Long Travels',
        destination: 'Any Destination',
        expert: 'Jessica Lee',
        expertise: 'Digital Nomad Coach, 8 years',
        description: 'Master the skill of traveling with only a carry-on for extended trips, saving money and hassle.',
        content: 'Choose neutral colored clothes that mix well. Pack versatile pieces. Use packing cubes. Wear bulky items. Plan to rewash clothes. Bring travel-size toiletries. Invest in quality essentials.',
        category: 'Packing',
        difficulty: 'Beginner',
        readTime: 6,
        likes: 6234,
        helpful: 2534,
        date: '2024-01-08'
    },
    {
        id: 'language-tips',
        title: 'Learning Travel Phrases: 30-Day Challenge',
        destination: 'Language Destinations',
        expert: 'Prof. Carlos Mendez',
        expertise: 'Linguistics & Travel, 15 years',
        description: 'Quick language learning tips for travelers to communicate effectively in any destination.',
        content: 'Learn 20 essential phrases. Use translation apps wisely. Practice pronunciation. Engage with locals. Use language apps daily. Watch local movies. Be patient with yourself.',
        category: 'Language',
        difficulty: 'Beginner',
        readTime: 7,
        likes: 3456,
        helpful: 1289,
        date: '2024-01-05'
    },
    {
        id: 'budget-optimization',
        title: 'Traveling on $50/Day: Advanced Budgeting',
        destination: 'Any Destination',
        expert: 'Tom Walker',
        expertise: 'Budget Travel Expert, 12 years',
        description: 'Strategies for ultra-budget travel including accommodation hacks, food tips, and transport savings.',
        content: 'Cook your own meals. Stay in hostels or guesthouses. Use free attractions. Take buses instead of flights. Book in advance. Join travel communities. Be flexible with dates.',
        category: 'Budget Travel',
        difficulty: 'Advanced',
        readTime: 12,
        likes: 7892,
        helpful: 3456,
        date: '2024-01-02'
    }
];
export default function ExpertTips() {
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('');
    const [selectedDifficulty, setSelectedDifficulty] = useState('');
    const [showCommentForm, setShowCommentForm] = useState(false);
    const allCategories = Array.from(new Set(tips.map(t => t.category)));
    const difficulties = ['Beginner', 'Intermediate', 'Advanced'];
    const filteredTips = tips.filter(tip => {
        const matchesSearch = tip.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            tip.destination.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesCategory = !selectedCategory || tip.category === selectedCategory;
        const matchesDifficulty = !selectedDifficulty || tip.difficulty === selectedDifficulty;
        return matchesSearch && matchesCategory && matchesDifficulty;
    });
    return (<div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="relative py-24 overflow-hidden">
        <div className="absolute inset-0 parallax-bg opacity-40"/>
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center max-w-4xl mx-auto">
            <div className="inline-flex items-center gap-2 glass rounded-full px-6 py-3 mb-8 border border-sapphire/30">
              <Lightbulb className="h-5 w-5 text-sapphire"/>
              <span className="text-sm font-medium bg-gradient-to-r from-sapphire-light to-emerald-light bg-clip-text text-transparent">
                Insider Knowledge from Travel Experts
              </span>
            </div>
            <h1 className="font-haglos text-3xl sm:text-5xl md:text-7xl font-bold mb-8 bg-gradient-to-r from-sapphire-light to-emerald-light bg-clip-text text-transparent">
              EXPERT TIPS
            </h1>
            <p className="text-xl text-muted-foreground leading-relaxed mb-8">
              Learn from seasoned travel experts with decades of combined experience. 
              Get practical advice for every aspect of your journey.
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
                <Lightbulb className="h-5 w-5 text-muted-foreground"/>
              </div>
              <Input placeholder="Search tips by destination, topic..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="pl-12 h-12 text-base"/>
            </div>

            <div className="space-y-3">
              <div>
                <p className="text-sm font-medium mb-2">Category</p>
                <div className="flex flex-wrap gap-2">
                  <Button variant={!selectedCategory ? 'default' : 'outline'} size="sm" onClick={() => setSelectedCategory('')} className={!selectedCategory ? 'bg-gradient-to-r from-sapphire to-emerald' : ''}>
                    All Categories
                  </Button>
                  {allCategories.map(category => (<Button key={category} variant={selectedCategory === category ? 'default' : 'outline'} size="sm" onClick={() => setSelectedCategory(category)} className={selectedCategory === category ? 'bg-gradient-to-r from-sapphire to-emerald' : ''}>
                      {category}
                    </Button>))}
                </div>
              </div>

              <div>
                <p className="text-sm font-medium mb-2">Difficulty Level</p>
                <div className="flex flex-wrap gap-2">
                  <Button variant={!selectedDifficulty ? 'default' : 'outline'} size="sm" onClick={() => setSelectedDifficulty('')} className={!selectedDifficulty ? 'bg-gradient-to-r from-sapphire to-emerald' : ''}>
                    All Levels
                  </Button>
                  {difficulties.map(difficulty => (<Button key={difficulty} variant={selectedDifficulty === difficulty ? 'default' : 'outline'} size="sm" onClick={() => setSelectedDifficulty(difficulty)} className={selectedDifficulty === difficulty ? 'bg-gradient-to-r from-sapphire to-emerald' : ''}>
                      {difficulty}
                    </Button>))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Tips Grid */}
      <section className="py-20">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          {filteredTips.length > 0 ? (<div className="space-y-6">
              {filteredTips.map((tip) => (<Card key={tip.id} className="overflow-hidden hover:shadow-lg transition-all duration-300">
                  <CardHeader className="pb-4">
                    <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                      <div className="flex-1">
                        <CardTitle className="text-2xl font-haglos mb-3">{tip.title}</CardTitle>
                        <p className="text-sm text-muted-foreground flex items-center gap-1 mb-3">
                          <MapPin className="h-4 w-4"/>
                          {tip.destination}
                        </p>
                        <div className="flex items-center gap-3">
                          <div className="flex items-center gap-1">
                            <Award className="h-4 w-4 text-sapphire"/>
                            <span className="text-sm font-medium">{tip.expert}</span>
                          </div>
                          <span className="text-xs text-muted-foreground">({tip.expertise})</span>
                        </div>
                      </div>
                      <div className="flex flex-col gap-2 md:items-end">
                        <Badge className="w-fit bg-gradient-to-r from-sapphire to-emerald">
                          {tip.difficulty}
                        </Badge>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <Clock className="h-4 w-4"/>
                          {tip.readTime} min read
                        </div>
                      </div>
                    </div>
                  </CardHeader>

                  <CardContent className="space-y-4">
                    <p className="text-muted-foreground">{tip.description}</p>
                    
                    <div className="bg-muted/30 p-4 rounded-lg">
                      <p className="text-sm">{tip.content}</p>
                    </div>

                    <div className="flex flex-wrap items-center gap-4">
                      <Badge variant="outline">{tip.category}</Badge>
                      <span className="text-xs text-muted-foreground">{new Date(tip.date).toLocaleDateString()}</span>
                    </div>

                    <div className="flex flex-wrap gap-3 pt-4 border-t">
                      <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-sapphire">
                        <Heart className="h-4 w-4 mr-1"/>
                        {tip.likes} Likes
                      </Button>
                      <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-emerald">
                        <MessageCircle className="h-4 w-4 mr-1"/>
                        {tip.helpful} Helpful
                      </Button>
                      <Button variant="ghost" size="sm" onClick={() => setShowCommentForm(!showCommentForm)}>
                        <MessageCircle className="h-4 w-4 mr-1"/>
                        Comment
                      </Button>
                    </div>
                  </CardContent>
                </Card>))}
            </div>) : (<div className="text-center py-12">
              <Lightbulb className="h-16 w-16 text-muted-foreground mx-auto mb-4 opacity-50"/>
              <p className="text-lg text-muted-foreground">No tips found matching your criteria.</p>
              <Button variant="outline" onClick={() => { setSearchQuery(''); setSelectedCategory(''); setSelectedDifficulty(''); }} className="mt-4">
                Clear Filters
              </Button>
            </div>)}
        </div>
      </section>

      {/* Expert Bio Section */}
      <section className="py-20 bg-gradient-to-r from-sapphire/10 to-emerald/10">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="font-haglos text-3xl font-bold mb-12 text-center">Our Travel Experts</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {Array.from(new Set(tips.map(t => t.expert))).map((expert, idx) => (<Card key={idx} className="text-center">
                <CardContent className="pt-6">
                  <div className="w-16 h-16 bg-gradient-to-br from-sapphire to-emerald rounded-full mx-auto mb-3 flex items-center justify-center">
                    <Users className="h-8 w-8 text-white"/>
                  </div>
                  <h3 className="font-semibold mb-2">{expert}</h3>
                  <p className="text-xs text-muted-foreground">Expert Travel Guide</p>
                </CardContent>
              </Card>))}
          </div>
        </div>
      </section>
    </div>);
}
