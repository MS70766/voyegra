import { HelpCircle, Search, ChevronDown, Globe, Users, DollarSign, FileText } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { useState } from 'react';
import { Collapsible, CollapsibleContent, CollapsibleTrigger, } from '@/components/ui/collapsible';
const faqItems = [
    {
        id: 'faq-1',
        category: 'Booking & Reservations',
        question: 'How far in advance should I book my flights?',
        answer: 'Generally, booking 2-3 months in advance offers the best prices. For international flights, consider booking 3-6 months ahead. However, domestic flights can sometimes be booked closer to your travel date. Use price tracking tools to monitor fares and set up alerts for your route.'
    },
    {
        id: 'faq-2',
        category: 'Booking & Reservations',
        question: 'What is the best day of the week to book flights?',
        answer: 'Tuesdays and Wednesdays typically have cheaper flights as airlines release new inventory and competitors adjust prices. Avoid booking on weekends when prices often increase. Early morning searches also tend to show lower prices than evening searches.'
    },
    {
        id: 'faq-3',
        category: 'Visas & Documentation',
        question: 'What documents do I need for international travel?',
        answer: 'Most countries require a valid passport with at least 6 months validity remaining. Some require visas, travel insurance, and proof of return. Check your destination\'s embassy website for specific requirements. Keep digital copies of all documents separate from originals.'
    },
    {
        id: 'faq-4',
        category: 'Visas & Documentation',
        question: 'How long does a visa typically take to process?',
        answer: 'Processing times vary widely by country and type (tourist, business, etc.). Tourist visas typically take 1-4 weeks, but can take longer during peak seasons. Apply as early as possible - many countries recommend 6-8 weeks before travel. Some offer expedited processing for additional fees.'
    },
    {
        id: 'faq-5',
        category: 'Health & Safety',
        question: 'What vaccinations should I get for travel?',
        answer: 'Vaccinations depend on your destination. Common vaccines include Yellow Fever, Hepatitis A & B, and Typhoid. Consult your doctor 4-6 weeks before departure. Check CDC or WHO websites for destination-specific recommendations. Travel insurance often covers vaccination-related illnesses.'
    },
    {
        id: 'faq-6',
        category: 'Health & Safety',
        question: 'Is travel insurance necessary?',
        answer: 'While not legally required, travel insurance is highly recommended. It covers medical emergencies, trip cancellations, lost baggage, and evacuation. Choose a plan that covers your activities and destinations. Read reviews and understand exclusions carefully. Budget 5-10% of your trip cost for insurance.'
    },
    {
        id: 'faq-7',
        category: 'Money & Currency',
        question: 'What is the best way to exchange currency?',
        answer: 'ATMs typically offer the best exchange rates. Inform your bank of travel dates to prevent card blocks. Avoid airport exchanges which charge high fees. Carry a small amount of local currency for immediate needs. Use credit cards with no foreign transaction fees when possible.'
    },
    {
        id: 'faq-8',
        category: 'Money & Currency',
        question: 'How much cash should I carry while traveling?',
        answer: 'Carry only what you need for 1-2 days of expenses. Keep the rest in cards or stored safely. Have some cash in local currency and some in USD/EUR as backup. Keep emergency cash separate from daily spending money. The amount varies by destination and personal comfort level.'
    },
    {
        id: 'faq-9',
        category: 'Accommodation',
        question: 'Which accommodation platform is safest to use?',
        answer: 'Airbnb and Booking.com are widely used and trusted. Read reviews thoroughly and look for hosts/properties with many positive ratings. Verify the property matches photos. Use secure payment methods. Book accommodations with cancellation policies that suit your needs.'
    },
    {
        id: 'faq-10',
        category: 'Accommodation',
        question: 'What is a good budget for accommodation by destination?',
        answer: 'Budget accommodations: $15-40/night (hostels, basic rooms). Mid-range: $40-100/night (3-star hotels, good Airbnbs). Luxury: $100+/night. Prices vary significantly by location. Southeast Asia is cheaper than Europe. Peak seasons cost 20-50% more. Book during shoulder seasons for better value.'
    },
    {
        id: 'faq-11',
        category: 'Transportation',
        question: 'How do I get around in a new city cheaply?',
        answer: 'Use public transportation (buses, trains, metros) which are economical and cultural experiences. Buy multi-day passes for savings. Walk to nearby attractions. Consider ride-sharing services. Some cities offer tourist cards with unlimited transport and attraction access. Avoid taxis at airports if possible.'
    },
    {
        id: 'faq-12',
        category: 'Packing & Logistics',
        question: 'What are essential items I should pack?',
        answer: 'Essentials: Passport, travel documents, medications, chargers, adapters, copies of important documents, toiletries, appropriate clothing, and comfortable shoes. Research your destination\'s weather and activities. Pack light - 60% of what you think you need. Use packing cubes for organization.'
    },
    {
        id: 'faq-13',
        category: 'General Travel',
        question: 'Best time to visit major destinations?',
        answer: 'Peak season offers best weather but is crowded and expensive. Shoulder seasons (spring/fall) provide good weather with fewer crowds. Off-season is budget-friendly but may have limited services. Check destination-specific factors: monsoons, hurricanes, extreme heat/cold. Research events and holidays.'
    },
    {
        id: 'faq-14',
        category: 'General Travel',
        question: 'How can I travel responsibly?',
        answer: 'Respect local cultures and customs. Learn basic phrases in local language. Support local businesses over chains. Avoid activities that exploit animals or people. Minimize plastic use. Respect natural sites and archaeological areas. Hire local guides. Tip appropriately by local standards.'
    }
];
export default function TravelFAQ() {
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('');
    const [expandedItems, setExpandedItems] = useState(new Set());
    const allCategories = Array.from(new Set(faqItems.map(item => item.category)));
    const filteredFAQ = faqItems.filter(item => {
        const matchesSearch = item.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
            item.answer.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesCategory = !selectedCategory || item.category === selectedCategory;
        return matchesSearch && matchesCategory;
    });
    const toggleItem = (id) => {
        const newExpanded = new Set(expandedItems);
        if (newExpanded.has(id)) {
            newExpanded.delete(id);
        }
        else {
            newExpanded.add(id);
        }
        setExpandedItems(newExpanded);
    };
    return (<div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="relative py-24 overflow-hidden">
        <div className="absolute inset-0 parallax-bg opacity-40"/>
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center max-w-4xl mx-auto">
            <div className="inline-flex items-center gap-2 glass rounded-full px-6 py-3 mb-8 border border-sapphire/30">
              <HelpCircle className="h-5 w-5 text-sapphire"/>
              <span className="text-sm font-medium bg-gradient-to-r from-sapphire-light to-emerald-light bg-clip-text text-transparent">
                Common Travel Questions Answered
              </span>
            </div>
            <h1 className="font-haglos text-3xl sm:text-5xl md:text-7xl font-bold mb-8 bg-gradient-to-r from-sapphire-light to-emerald-light bg-clip-text text-transparent">
              TRAVEL FAQ
            </h1>
            <p className="text-xl text-muted-foreground leading-relaxed mb-8">
              Find answers to the most frequently asked travel questions. 
              From booking to packing, we've got you covered.
            </p>
          </div>
        </div>
      </section>

      {/* Search Section */}
      <section className="py-12 bg-muted/30">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mx-auto space-y-6">
            <div className="relative">
              <div className="absolute left-4 top-1/2 transform -translate-y-1/2">
                <Search className="h-5 w-5 text-muted-foreground"/>
              </div>
              <Input placeholder="Search FAQ by keyword..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="pl-12 h-12 text-base"/>
            </div>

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
      </section>

      {/* FAQ List */}
      <section className="py-20">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-4xl mx-auto space-y-4">
            {filteredFAQ.length > 0 ? (filteredFAQ.map((item) => (<Card key={item.id} className="overflow-hidden hover:shadow-md transition-shadow">
                  <Collapsible open={expandedItems.has(item.id)} onOpenChange={() => toggleItem(item.id)}>
                    <CollapsibleTrigger asChild>
                      <div className="flex items-center justify-between p-6 cursor-pointer">
                        <div className="flex-1 text-left">
                          <Badge variant="outline" className="mb-3 text-xs">
                            {item.category}
                          </Badge>
                          <h3 className="font-semibold text-lg hover:text-sapphire transition-colors">
                            {item.question}
                          </h3>
                        </div>
                        <ChevronDown className={`h-5 w-5 text-muted-foreground transition-transform ml-4 flex-shrink-0 ${expandedItems.has(item.id) ? 'rotate-180' : ''}`}/>
                      </div>
                    </CollapsibleTrigger>
                    <CollapsibleContent>
                      <div className="px-6 pb-6 border-t">
                        <p className="text-muted-foreground leading-relaxed mb-4">{item.answer}</p>
                        <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-sapphire">
                          👍 Helpful ({item.helpful ?? 0})
                        </Button>
                      </div>
                    </CollapsibleContent>
                  </Collapsible>
                </Card>))) : (<div className="text-center py-12">
                <HelpCircle className="h-16 w-16 text-muted-foreground mx-auto mb-4 opacity-50"/>
                <p className="text-lg text-muted-foreground">No FAQ items found matching your search.</p>
                <Button variant="outline" onClick={() => { setSearchQuery(''); setSelectedCategory(''); }} className="mt-4">
                  Clear Filters
                </Button>
              </div>)}
          </div>
        </div>
      </section>

      {/* Quick Links */}
      <section className="py-20 bg-gradient-to-r from-sapphire/10 to-emerald/10">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="font-haglos text-3xl font-bold mb-12 text-center">Quick Help Categories</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card className="text-center hover:shadow-lg transition-shadow">
              <CardContent className="pt-6">
                <FileText className="h-12 w-12 text-sapphire mx-auto mb-3"/>
                <h3 className="font-semibold mb-2">Documentation</h3>
                <p className="text-sm text-muted-foreground">Passport, visa, and travel documents</p>
              </CardContent>
            </Card>
            <Card className="text-center hover:shadow-lg transition-shadow">
              <CardContent className="pt-6">
                <DollarSign className="h-12 w-12 text-emerald mx-auto mb-3"/>
                <h3 className="font-semibold mb-2">Money & Budget</h3>
                <p className="text-sm text-muted-foreground">Currency, costs, and financial tips</p>
              </CardContent>
            </Card>
            <Card className="text-center hover:shadow-lg transition-shadow">
              <CardContent className="pt-6">
                <Globe className="h-12 w-12 text-sapphire-light mx-auto mb-3"/>
                <h3 className="font-semibold mb-2">Destinations</h3>
                <p className="text-sm text-muted-foreground">Location guides and travel times</p>
              </CardContent>
            </Card>
            <Card className="text-center hover:shadow-lg transition-shadow">
              <CardContent className="pt-6">
                <Users className="h-12 w-12 text-emerald-light mx-auto mb-3"/>
                <h3 className="font-semibold mb-2">Groups & Tips</h3>
                <p className="text-sm text-muted-foreground">Traveling with others and advice</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Contact Support */}
      <section className="py-20">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mx-auto text-center">
            <h2 className="font-haglos text-3xl font-bold mb-6">Didn't find your answer?</h2>
            <p className="text-lg text-muted-foreground mb-8">
              Contact our support team for personalized assistance with your travel questions.
            </p>
            <Button className="bg-gradient-to-r from-sapphire to-sapphire-dark hover:opacity-90 text-white">
              Contact Support
            </Button>
          </div>
        </div>
      </section>
    </div>);
}
