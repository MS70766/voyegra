import { useState } from 'react';
import { ChevronDown, Search, MessageCircle, BookOpen, Shield } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
export default function HelpCenter() {
    const [searchQuery, setSearchQuery] = useState('');
    const [expandedIndex, setExpandedIndex] = useState(null);
    const faqData = [
        {
            category: 'Getting Started',
            items: [
                {
                    question: 'How do I create an account?',
                    answer: 'Visit our Sign Up page and fill in your email, password, and basic information. You can sign up using email or connect via social media platforms.'
                },
                {
                    question: 'What information do I need to book a tour?',
                    answer: 'You\'ll need valid identification, emergency contact information, and any special requirements or preferences for your tour. Payment information is also required during checkout.'
                },
                {
                    question: 'Is there an app for mobile devices?',
                    answer: 'Voyagera is fully responsive on mobile browsers. You can bookmark the site for quick access. Native apps are coming soon!'
                }
            ]
        },
        {
            category: 'Bookings & Cancellations',
            items: [
                {
                    question: 'How far in advance should I book?',
                    answer: 'We recommend booking at least 2-4 weeks in advance for popular destinations. Last-minute bookings are available for selected tours with premium pricing.'
                },
                {
                    question: 'What is your cancellation policy?',
                    answer: 'Cancellations made 30+ days before the tour date receive a full refund. 15-29 days: 50% refund. Less than 15 days: non-refundable. Travel insurance is recommended.'
                },
                {
                    question: 'Can I modify my booking?',
                    answer: 'Yes! You can modify dates, number of travelers, or tour details up to 14 days before your trip. Visit your Booking History to make changes.'
                }
            ]
        },
        {
            category: 'Accommodations & Flights',
            items: [
                {
                    question: 'Are accommodations included in the tour price?',
                    answer: 'It depends on your tour package. Check the detailed itinerary for what\'s included. We partner with quality hotels and can help book additional stays.'
                },
                {
                    question: 'How do I book flights through Voyagera?',
                    answer: 'Our flight comparison tool connects you with multiple airlines to find the best rates. Click "Flight Tickets" in the navigation to start comparing options.'
                },
                {
                    question: 'Can I get travel insurance?',
                    answer: 'Yes! We partner with leading travel insurance providers. Coverage options can be added during checkout for peace of mind.'
                }
            ]
        },
        {
            category: 'Guides & Safety',
            items: [
                {
                    question: 'How are tour guides selected?',
                    answer: 'All guides are vetted professionals with local expertise, language skills, and safety certifications. You can view guide profiles before booking.'
                },
                {
                    question: 'What safety measures are in place?',
                    answer: 'We maintain strict safety standards, provide travel insurance options, share detailed itineraries, and have 24/7 customer support. See our Safety Guidelines for details.'
                },
                {
                    question: 'What happens if a tour is cancelled?',
                    answer: 'If Voyagera or a guide cancels a tour, we provide a full refund or reschedule for another date at no extra cost.'
                }
            ]
        },
        {
            category: 'Payment & Account',
            items: [
                {
                    question: 'What payment methods do you accept?',
                    answer: 'We accept all major credit cards, debit cards, PayPal, and bank transfers. All transactions are secure and encrypted.'
                },
                {
                    question: 'How do I reset my password?',
                    answer: 'Click "Forgot Password" on the Sign In page. We\'ll send you a reset link to your registered email address.'
                },
                {
                    question: 'How do I contact customer support?',
                    answer: 'You can reach us via email (hello@voyagera.ai), phone (+1 555-987-6543), or live chat. Support is available 24/7.'
                }
            ]
        }
    ];
    const filteredFAQ = faqData.map(category => ({
        ...category,
        items: category.items.filter(item => item.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
            item.answer.toLowerCase().includes(searchQuery.toLowerCase()))
    })).filter(category => category.items.length > 0);
    return (<div className="min-h-screen pt-24 pb-16">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="max-w-3xl mx-auto text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold mb-4 bg-gradient-to-r from-sapphire-light to-emerald-light bg-clip-text text-transparent font-haglos">
            Help Center
          </h1>
          <p className="text-lg text-muted-foreground mb-8">
            Find answers to common questions and get support for your travels
          </p>

          {/* Search */}
          <div className="relative mb-8">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-muted-foreground"/>
            <Input placeholder="Search help articles..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="pl-12 h-12 rounded-xl border-sapphire/30 glass"/>
          </div>
        </div>

        {/* Support Options */}
        <div className="grid md:grid-cols-3 gap-6 mb-16">
          <Card className="glass border-sapphire/20 hover:border-sapphire/40 transition-all">
            <CardContent className="p-6 text-center">
              <div className="w-12 h-12 mx-auto mb-4 bg-gradient-to-br from-sapphire to-emerald rounded-lg flex items-center justify-center">
                <BookOpen className="h-6 w-6 text-white"/>
              </div>
              <h3 className="font-semibold mb-2">Documentation</h3>
              <p className="text-sm text-muted-foreground">Browse detailed guides and tutorials</p>
            </CardContent>
          </Card>

          <Card className="glass border-emerald/20 hover:border-emerald/40 transition-all">
            <CardContent className="p-6 text-center">
              <div className="w-12 h-12 mx-auto mb-4 bg-gradient-to-br from-emerald to-sapphire rounded-lg flex items-center justify-center">
                <MessageCircle className="h-6 w-6 text-white"/>
              </div>
              <h3 className="font-semibold mb-2">Contact Support</h3>
              <p className="text-sm text-muted-foreground">hello@voyagera.ai • +1 (555) 987-6543</p>
            </CardContent>
          </Card>

          <Card className="glass border-sapphire/20 hover:border-sapphire/40 transition-all">
            <CardContent className="p-6 text-center">
              <div className="w-12 h-12 mx-auto mb-4 bg-gradient-to-br from-sapphire to-emerald rounded-lg flex items-center justify-center">
                <Shield className="h-6 w-6 text-white"/>
              </div>
              <h3 className="font-semibold mb-2">Safety Information</h3>
              <p className="text-sm text-muted-foreground">Learn about our safety standards</p>
            </CardContent>
          </Card>
        </div>

        {/* FAQ */}
        <div className="max-w-3xl mx-auto">
          <h2 className="text-3xl font-bold mb-8">Frequently Asked Questions</h2>

          {filteredFAQ.length === 0 ? (<Card className="glass border-sapphire/20">
              <CardContent className="p-8 text-center text-muted-foreground">
                No results found. Try a different search query.
              </CardContent>
            </Card>) : (filteredFAQ.map((category, catIndex) => (<div key={catIndex} className="mb-8">
                <h3 className="text-lg font-semibold mb-4 text-foreground">{category.category}</h3>
                <div className="space-y-3">
                  {category.items.map((item, itemIndex) => {
                const globalIndex = catIndex * 100 + itemIndex;
                const isExpanded = expandedIndex === globalIndex;
                return (<Card key={itemIndex} className="glass border-sapphire/20 hover:border-sapphire/40 transition-all cursor-pointer" onClick={() => setExpandedIndex(isExpanded ? null : globalIndex)}>
                        <CardContent className="p-0">
                          <div className="flex items-center justify-between p-5">
                            <h4 className="font-medium text-foreground pr-4">
                              {item.question}
                            </h4>
                            <ChevronDown className={`h-5 w-5 text-sapphire transition-transform flex-shrink-0 ${isExpanded ? 'rotate-180' : ''}`}/>
                          </div>
                          {isExpanded && (<div className="px-5 pb-5 border-t border-sapphire/20 pt-4 text-muted-foreground leading-relaxed">
                              {item.answer}
                            </div>)}
                        </CardContent>
                      </Card>);
            })}
                </div>
              </div>)))}
        </div>

        {/* CTA Section */}
        <div className="mt-16 max-w-2xl mx-auto">
          <Card className="glass border-sapphire/20 bg-gradient-to-br from-sapphire/10 to-emerald/10">
            <CardContent className="p-8 text-center">
              <h3 className="text-2xl font-bold mb-3">Can't find what you're looking for?</h3>
              <p className="text-muted-foreground mb-6">
                Our support team is here to help. Reach out anytime!
              </p>
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <Button className="bg-gradient-to-r from-sapphire to-emerald hover:from-sapphire-dark hover:to-emerald-dark text-white rounded-xl cursor-pointer">
                  Contact Support
                </Button>
                <Button variant="outline" className="rounded-xl cursor-pointer">
                  Browse Documentation
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>);
}
