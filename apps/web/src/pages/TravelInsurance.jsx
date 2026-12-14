import { CheckCircle, AlertCircle, Shield, Clock, DollarSign, Globe } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
export default function TravelInsurance() {
    const insurancePlans = [
        {
            name: 'Basic Protection',
            price: '$9.99',
            duration: 'Per trip',
            coverage: [
                'Trip cancellation (up to $1,000)',
                'Emergency medical (up to $10,000)',
                'Lost luggage coverage',
                'Travel delay assistance',
                '24/7 emergency support'
            ]
        },
        {
            name: 'Premium Coverage',
            price: '$24.99',
            duration: 'Per trip',
            coverage: [
                'Trip cancellation (up to $5,000)',
                'Emergency medical (up to $50,000)',
                'Lost luggage coverage',
                'Travel delay assistance',
                'Evacuation assistance',
                'Pre-existing condition waiver',
                '24/7 emergency support'
            ],
            highlighted: true
        },
        {
            name: 'Ultimate Peace of Mind',
            price: '$39.99',
            duration: 'Per trip',
            coverage: [
                'Trip cancellation (up to $10,000)',
                'Emergency medical (up to $100,000)',
                'Lost luggage coverage',
                'Travel delay assistance',
                'Evacuation assistance',
                'Emergency dental & vision',
                'Adventure activity coverage',
                'Pre-existing condition waiver',
                '24/7 emergency support'
            ]
        }
    ];
    const whyCoverage = [
        {
            icon: AlertCircle,
            title: 'Unexpected Situations Happen',
            description: 'Flights are delayed, illnesses occur, and emergencies can\'t be predicted. Travel insurance protects your investment.'
        },
        {
            icon: DollarSign,
            title: 'Protect Your Investment',
            description: 'Get reimbursed for cancellations, medical emergencies, and other unforeseen events that affect your trip.'
        },
        {
            icon: Globe,
            title: 'Global Coverage',
            description: 'Our insurance partners cover over 195 countries and territories with consistent protection worldwide.'
        },
        {
            icon: Clock,
            title: 'Instant Claims',
            description: 'File claims anytime, anywhere. Most claims are processed within 5-7 business days.'
        }
    ];
    return (<div className="min-h-screen pt-24 pb-16">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="max-w-3xl mx-auto text-center mb-12">
          <div className="inline-flex items-center gap-2 glass rounded-full px-6 py-3 mb-6 border border-sapphire/30">
            <Shield className="h-5 w-5 text-sapphire"/>
            <span className="text-sm font-medium">Travel Protection</span>
          </div>
          <h1 className="text-4xl md:text-5xl font-bold mb-4 bg-gradient-to-r from-sapphire-light to-emerald-light bg-clip-text text-transparent font-haglos">
            Travel Insurance
          </h1>
          <p className="text-lg text-muted-foreground mb-8">
            Travel with confidence. Comprehensive coverage for every adventure.
          </p>
        </div>

        {/* Why Insurance */}
        <div className="grid md:grid-cols-2 gap-6 mb-16">
          {whyCoverage.map((item, index) => {
            const Icon = item.icon;
            return (<Card key={index} className="glass border-sapphire/20">
                <CardContent className="p-6">
                  <div className="flex gap-4">
                    <div className="w-12 h-12 bg-gradient-to-br from-sapphire to-emerald rounded-lg flex items-center justify-center flex-shrink-0">
                      <Icon className="h-6 w-6 text-white"/>
                    </div>
                    <div>
                      <h3 className="font-semibold mb-2 text-foreground">{item.title}</h3>
                      <p className="text-muted-foreground text-sm">{item.description}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>);
        })}
        </div>

        {/* Plans */}
        <div className="mb-16">
          <h2 className="text-3xl font-bold mb-8 text-center">Insurance Plans</h2>
          <div className="grid md:grid-cols-3 gap-6">
            {insurancePlans.map((plan, index) => (<Card key={index} className={`glass border-sapphire/20 transition-all ${plan.highlighted ? 'border-emerald/40 ring-1 ring-emerald/20 transform scale-105' : ''}`}>
                <CardHeader className={plan.highlighted ? 'bg-gradient-to-r from-emerald/10 to-sapphire/10' : ''}>
                  {plan.highlighted && (<div className="inline-flex items-center gap-2 w-fit mb-3 glass rounded-full px-3 py-1 border border-emerald/30 text-xs font-medium text-emerald">
                      <Star className="h-3 w-3"/>
                      Most Popular
                    </div>)}
                  <CardTitle className="text-2xl">{plan.name}</CardTitle>
                  <div className="mt-4">
                    <span className="text-3xl font-bold">{plan.price}</span>
                    <span className="text-muted-foreground ml-2">/{plan.duration}</span>
                  </div>
                </CardHeader>
                <CardContent className="p-6">
                  <ul className="space-y-3 mb-6">
                    {plan.coverage.map((item, idx) => (<li key={idx} className="flex items-start gap-3">
                        <CheckCircle className="h-5 w-5 text-emerald flex-shrink-0 mt-0.5"/>
                        <span className="text-sm text-foreground">{item}</span>
                      </li>))}
                  </ul>
                  <Button className={`w-full rounded-xl ${plan.highlighted
                ? 'bg-gradient-to-r from-sapphire to-emerald hover:from-sapphire-dark hover:to-emerald-dark text-white'
                : 'bg-sapphire/10 hover:bg-sapphire/20 text-sapphire'} cursor-pointer`}>
                    Select Plan
                  </Button>
                </CardContent>
              </Card>))}
          </div>
        </div>

        {/* What's Covered */}
        <div className="mb-16">
          <div className="max-w-3xl mx-auto">
            <h2 className="text-3xl font-bold mb-8">What's Covered</h2>
            <div className="grid md:grid-cols-2 gap-6">
              <Card className="glass border-sapphire/20">
                <CardHeader>
                  <CardTitle className="text-lg">Trip Cancellation</CardTitle>
                </CardHeader>
                <CardContent className="text-muted-foreground text-sm">
                  Reimbursement for pre-paid, non-refundable trip costs if you need to cancel for a covered reason.
                </CardContent>
              </Card>

              <Card className="glass border-emerald/20">
                <CardHeader>
                  <CardTitle className="text-lg">Medical Coverage</CardTitle>
                </CardHeader>
                <CardContent className="text-muted-foreground text-sm">
                  Emergency medical expenses, hospitalization, and emergency dental covered while traveling.
                </CardContent>
              </Card>

              <Card className="glass border-sapphire/20">
                <CardHeader>
                  <CardTitle className="text-lg">Baggage Protection</CardTitle>
                </CardHeader>
                <CardContent className="text-muted-foreground text-sm">
                  Coverage for lost, damaged, or delayed baggage with compensation for essential purchases.
                </CardContent>
              </Card>

              <Card className="glass border-emerald/20">
                <CardHeader>
                  <CardTitle className="text-lg">Travel Delays</CardTitle>
                </CardHeader>
                <CardContent className="text-muted-foreground text-sm">
                  Reimbursement for accommodation and meals if your journey is delayed over 12 hours.
                </CardContent>
              </Card>

              <Card className="glass border-sapphire/20">
                <CardHeader>
                  <CardTitle className="text-lg">Evacuation Assistance</CardTitle>
                </CardHeader>
                <CardContent className="text-muted-foreground text-sm">
                  Emergency evacuation and repatriation services in case of serious illness or natural disasters.
                </CardContent>
              </Card>

              <Card className="glass border-emerald/20">
                <CardHeader>
                  <CardTitle className="text-lg">24/7 Support</CardTitle>
                </CardHeader>
                <CardContent className="text-muted-foreground text-sm">
                  Round-the-clock multilingual customer support and emergency assistance coordination.
                </CardContent>
              </Card>
            </div>
          </div>
        </div>

        {/* FAQ */}
        <div className="max-w-3xl mx-auto mb-16">
          <h2 className="text-3xl font-bold mb-8">Common Questions</h2>
          <div className="space-y-4">
            <Card className="glass border-sapphire/20">
              <CardContent className="p-6">
                <p className="font-semibold mb-2">Can I add insurance after booking?</p>
                <p className="text-muted-foreground text-sm">
                  Yes! You can add insurance up to 14 days before your trip departure date for full coverage.
                </p>
              </CardContent>
            </Card>

            <Card className="glass border-sapphire/20">
              <CardContent className="p-6">
                <p className="font-semibold mb-2">Does insurance cover pre-existing conditions?</p>
                <p className="text-muted-foreground text-sm">
                  Our Premium and Ultimate plans include a waiver for pre-existing conditions if purchased within 14 days of your first trip deposit.
                </p>
              </CardContent>
            </Card>

            <Card className="glass border-sapphire/20">
              <CardContent className="p-6">
                <p className="font-semibold mb-2">How do I file a claim?</p>
                <p className="text-muted-foreground text-sm">
                  Contact our support team with documentation. Most claims are processed within 5-7 business days.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* CTA */}
        <div className="max-w-2xl mx-auto">
          <Card className="glass border-sapphire/20 bg-gradient-to-br from-sapphire/10 to-emerald/10">
            <CardContent className="p-8 text-center">
              <h3 className="text-2xl font-bold mb-3">Ready to Travel Protected?</h3>
              <p className="text-muted-foreground mb-6">
                Add insurance to your next booking and travel with complete peace of mind.
              </p>
              <Button className="bg-gradient-to-r from-sapphire to-emerald hover:from-sapphire-dark hover:to-emerald-dark text-white rounded-xl px-8 cursor-pointer">
                Browse Tours & Add Insurance
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>);
}
function Star({ className }) {
    return (<svg className={className} viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
      <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
    </svg>);
}
