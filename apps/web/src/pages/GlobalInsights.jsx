import { Globe, TrendingUp, AlertCircle, Cloud, DollarSign, Users, Zap, Award } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { useState } from 'react';
const insights = [
    {
        id: 'post-travel-boom',
        category: 'Travel Trends',
        title: 'Post-Holiday Travel Boom: Where Are People Going?',
        description: 'Analysis of travel patterns showing increased bookings to Southeast Asia and Central America in Q1 2024.',
        destinations: ['Thailand', 'Vietnam', 'Costa Rica', 'Guatemala'],
        impact: 'High',
        date: '2024-01-22',
        readTime: 8,
        trending: true,
        data: 'Travel bookings up 45% compared to same period last year'
    },
    {
        id: 'visa-changes-2024',
        category: 'Visa & Immigration',
        title: '2024 Visa Policy Updates: What Changed',
        description: 'Comprehensive guide to new visa regulations and changes affecting travelers in major destinations.',
        destinations: ['Schengen Zone', 'India', 'Egypt', 'Morocco'],
        impact: 'High',
        date: '2024-01-20',
        readTime: 10,
        trending: true,
        data: '12 countries updated visa policies in January 2024'
    },
    {
        id: 'currency-exchange',
        category: 'Money & Currency',
        title: 'Currency Exchange Rates: Best Times to Travel',
        description: 'Real-time analysis of currency exchanges to help you maximize your travel budget.',
        destinations: ['Europe', 'Japan', 'UK', 'Canada'],
        impact: 'Medium',
        date: '2024-01-21',
        readTime: 6,
        trending: false,
        data: 'USD strengthening against EUR, GBP weakening'
    },
    {
        id: 'climate-weather',
        category: 'Weather & Climate',
        title: 'Global Weather Patterns: Planning Your Trip',
        description: 'Comprehensive weather forecast and climate patterns for popular destinations through Q1 2024.',
        destinations: ['Australia', 'New Zealand', 'Northern Hemisphere', 'Tropics'],
        impact: 'High',
        date: '2024-01-19',
        readTime: 7,
        trending: true,
        data: 'Unusual monsoon patterns expected in SE Asia'
    },
    {
        id: 'events-festivals',
        category: 'Events & Festivals',
        title: 'Major Global Events in February & March',
        description: 'Guide to important festivals, events, and celebrations happening worldwide this quarter.',
        destinations: ['Japan', 'Spain', 'India', 'Dubai'],
        impact: 'Medium',
        date: '2024-01-18',
        readTime: 5,
        trending: false,
        data: '50+ major events scheduled across globe'
    },
    {
        id: 'safety-security',
        category: 'Safety & Security',
        title: 'Global Safety Report: Safest Destinations',
        description: 'Updated safety rankings and travel advisories for destinations worldwide in 2024.',
        destinations: ['Iceland', 'New Zealand', 'Portugal', 'Costa Rica'],
        impact: 'High',
        date: '2024-01-17',
        readTime: 9,
        trending: false,
        data: 'Global travel safety improved by 3% YoY'
    },
    {
        id: 'flight-prices',
        category: 'Flight & Transport',
        title: 'Flight Price Trends: When to Book Your Flight',
        description: 'Analysis of airfare trends and recommendations on best times to book flights to specific regions.',
        destinations: ['Europe', 'Asia', 'Americas', 'Africa'],
        impact: 'Medium',
        date: '2024-01-16',
        readTime: 6,
        trending: true,
        data: 'Flight prices 12-15% higher than historical average'
    },
    {
        id: 'tourism-recovery',
        category: 'Industry Updates',
        title: 'Tourism Recovery: Post-Crisis Insights',
        description: 'Overview of tourism recovery statistics and emerging destinations becoming popular.',
        destinations: ['Eastern Europe', 'Middle East', 'Africa', 'South America'],
        impact: 'Medium',
        date: '2024-01-15',
        readTime: 7,
        trending: false,
        data: 'Tourism revenue up 35% globally compared to 2023'
    }
];
export default function GlobalInsights() {
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('');
    const [showTrendingOnly, setShowTrendingOnly] = useState(false);
    const allCategories = Array.from(new Set(insights.map(i => i.category)));
    const filteredInsights = insights.filter(insight => {
        const matchesSearch = insight.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            insight.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
            insight.destinations.some(d => d.toLowerCase().includes(searchQuery.toLowerCase()));
        const matchesCategory = !selectedCategory || insight.category === selectedCategory;
        const matchesTrending = !showTrendingOnly || insight.trending;
        return matchesSearch && matchesCategory && matchesTrending;
    });
    return (<div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="relative py-24 overflow-hidden">
        <div className="absolute inset-0 parallax-bg opacity-40"/>
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center max-w-4xl mx-auto">
            <div className="inline-flex items-center gap-2 glass rounded-full px-6 py-3 mb-8 border border-sapphire/30">
              <Globe className="h-5 w-5 text-sapphire"/>
              <span className="text-sm font-medium bg-gradient-to-r from-sapphire-light to-emerald-light bg-clip-text text-transparent">
                Real-Time Travel Intelligence
              </span>
            </div>
            <h1 className="font-haglos text-3xl sm:text-5xl md:text-7xl font-bold mb-8 bg-gradient-to-r from-sapphire-light to-emerald-light bg-clip-text text-transparent">
              GLOBAL INSIGHTS
            </h1>
            <p className="text-xl text-muted-foreground leading-relaxed mb-8">
              Stay informed with real-time travel data, global trends, and expert insights. 
              Make smarter travel decisions with current information.
            </p>
          </div>
        </div>
      </section>

      {/* Key Stats */}
      <section className="py-20 bg-muted/30">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="font-haglos text-3xl font-bold mb-12 text-center">Global Travel Statistics</h2>
          <div className="grid md:grid-cols-4 gap-6">
            <Card className="text-center border-0">
              <CardContent className="pt-6">
                <TrendingUp className="h-12 w-12 text-sapphire mx-auto mb-3"/>
                <div className="text-3xl font-bold text-sapphire mb-1">+45%</div>
                <p className="text-sm text-muted-foreground">Travel Bookings Growth</p>
              </CardContent>
            </Card>
            <Card className="text-center border-0">
              <CardContent className="pt-6">
                <Globe className="h-12 w-12 text-emerald mx-auto mb-3"/>
                <div className="text-3xl font-bold text-emerald mb-1">195+</div>
                <p className="text-sm text-muted-foreground">Countries Covered</p>
              </CardContent>
            </Card>
            <Card className="text-center border-0">
              <CardContent className="pt-6">
                <Users className="h-12 w-12 text-sapphire-light mx-auto mb-3"/>
                <div className="text-3xl font-bold text-sapphire-light mb-1">1.4B</div>
                <p className="text-sm text-muted-foreground">International Arrivals/Year</p>
              </CardContent>
            </Card>
            <Card className="text-center border-0">
              <CardContent className="pt-6">
                <DollarSign className="h-12 w-12 text-emerald-light mx-auto mb-3"/>
                <div className="text-3xl font-bold text-emerald-light mb-1">$1.9T</div>
                <p className="text-sm text-muted-foreground">Global Tourism Market</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Search & Filter */}
      <section className="py-12 bg-background border-b">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-4xl mx-auto space-y-4">
            <div className="relative">
              <div className="absolute left-4 top-1/2 transform -translate-y-1/2">
                <Globe className="h-5 w-5 text-muted-foreground"/>
              </div>
              <Input placeholder="Search insights by topic, destination, or keyword..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="pl-12 h-12 text-base"/>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Button variant={!selectedCategory ? 'default' : 'outline'} size="sm" onClick={() => setSelectedCategory('')} className={!selectedCategory ? 'bg-gradient-to-r from-sapphire to-emerald' : ''}>
                All Categories
              </Button>
              {allCategories.map(category => (<Button key={category} variant={selectedCategory === category ? 'default' : 'outline'} size="sm" onClick={() => setSelectedCategory(category)} className={selectedCategory === category ? 'bg-gradient-to-r from-sapphire to-emerald' : ''}>
                  {category}
                </Button>))}
              <div className="ml-auto">
                <Button variant={showTrendingOnly ? 'default' : 'outline'} size="sm" onClick={() => setShowTrendingOnly(!showTrendingOnly)} className={showTrendingOnly ? 'bg-gradient-to-r from-sapphire to-emerald' : ''}>
                  <Zap className="h-4 w-4 mr-2"/>
                  Trending
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Insights List */}
      <section className="py-20">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          {filteredInsights.length > 0 ? (<div className="space-y-6 max-w-4xl mx-auto">
              {filteredInsights.map((insight) => (<Card key={insight.id} className="overflow-hidden hover:shadow-lg transition-all duration-300">
                  <CardContent className="pt-6 pb-6">
                    <div className="space-y-4">
                      <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-3">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <Badge variant="outline" className="text-xs">
                              {insight.category}
                            </Badge>
                            {insight.trending && (<Badge className="bg-gradient-to-r from-sapphire to-emerald text-xs">
                                <Zap className="h-3 w-3 mr-1"/>
                                Trending
                              </Badge>)}
                            <Badge variant="secondary" className="text-xs">
                              {insight.impact} Impact
                            </Badge>
                          </div>
                          <h3 className="text-xl font-haglos font-bold mb-2">{insight.title}</h3>
                          <p className="text-muted-foreground mb-4">{insight.description}</p>
                        </div>
                      </div>

                      <div className="bg-gradient-to-r from-sapphire/10 to-emerald/10 p-4 rounded-lg border border-sapphire/20">
                        <p className="font-semibold text-sm mb-2">Key Data:</p>
                        <p className="text-sm">{insight.data}</p>
                      </div>

                      <div className="flex flex-wrap items-center gap-3">
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <span>📍 Related to:</span>
                          {insight.destinations.map((dest, idx) => (<Badge key={idx} variant="secondary" className="text-xs">
                              {dest}
                            </Badge>))}
                        </div>
                        <div className="flex-1"/>
                        <span className="text-xs text-muted-foreground">{insight.readTime} min read</span>
                        <span className="text-xs text-muted-foreground">{new Date(insight.date).toLocaleDateString()}</span>
                      </div>

                      <div className="flex gap-2 pt-4 border-t">
                        <Button className="flex-1 bg-gradient-to-r from-sapphire to-sapphire-dark hover:opacity-90 text-white">
                          Read Full Insight
                        </Button>
                        <Button variant="outline">
                          Share
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>))}
            </div>) : (<div className="text-center py-12">
              <AlertCircle className="h-16 w-16 text-muted-foreground mx-auto mb-4 opacity-50"/>
              <p className="text-lg text-muted-foreground">No insights found matching your search.</p>
              <Button variant="outline" onClick={() => { setSearchQuery(''); setSelectedCategory(''); setShowTrendingOnly(false); }} className="mt-4">
                Clear Filters
              </Button>
            </div>)}
        </div>
      </section>

      {/* Subscribe Section */}
      <section className="py-20 bg-gradient-to-r from-sapphire/10 to-emerald/10">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mx-auto text-center">
            <Award className="h-16 w-16 text-sapphire mx-auto mb-4"/>
            <h2 className="font-haglos text-3xl font-bold mb-6">Stay Updated on Global Travel Trends</h2>
            <p className="text-lg text-muted-foreground mb-8">
              Get daily insights, trend reports, and travel alerts delivered to your inbox. 
              Never miss important information about your next destination.
            </p>
            <div className="flex flex-col sm:flex-row gap-3">
              <Input placeholder="Enter your email" type="email" className="flex-1 h-12"/>
              <Button className="bg-gradient-to-r from-sapphire to-sapphire-dark hover:opacity-90 text-white h-12 px-6">
                Subscribe
              </Button>
            </div>
            <p className="text-xs text-muted-foreground mt-3">
              Get 3 free premium insights this month when you subscribe
            </p>
          </div>
        </div>
      </section>

      {/* Data Sources */}
      <section className="py-20">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="font-haglos text-2xl font-bold mb-12 text-center">Our Data Sources</h2>
          <div className="grid md:grid-cols-4 gap-6 max-w-4xl mx-auto">
            <Card className="text-center border-0">
              <CardContent className="pt-6">
                <Cloud className="h-12 w-12 text-sapphire mx-auto mb-3"/>
                <h3 className="font-semibold mb-1">Weather APIs</h3>
                <p className="text-xs text-muted-foreground">Global weather patterns and forecasts</p>
              </CardContent>
            </Card>
            <Card className="text-center border-0">
              <CardContent className="pt-6">
                <Globe className="h-12 w-12 text-emerald mx-auto mb-3"/>
                <h3 className="font-semibold mb-1">Travel Data</h3>
                <p className="text-xs text-muted-foreground">Booking trends and flight data</p>
              </CardContent>
            </Card>
            <Card className="text-center border-0">
              <CardContent className="pt-6">
                <AlertCircle className="h-12 w-12 text-sapphire-light mx-auto mb-3"/>
                <h3 className="font-semibold mb-1">Official Sources</h3>
                <p className="text-xs text-muted-foreground">Government advisories and updates</p>
              </CardContent>
            </Card>
            <Card className="text-center border-0">
              <CardContent className="pt-6">
                <TrendingUp className="h-12 w-12 text-emerald-light mx-auto mb-3"/>
                <h3 className="font-semibold mb-1">Market Analysis</h3>
                <p className="text-xs text-muted-foreground">Tourism statistics and trends</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>
    </div>);
}
