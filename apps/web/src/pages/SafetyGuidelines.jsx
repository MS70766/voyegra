import { AlertTriangle, CheckCircle, Phone, MapPin, Users, Lock, Smartphone, AlertCircle } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
export default function SafetyGuidelines() {
    const safetyTips = [
        {
            icon: MapPin,
            title: 'Destination Safety',
            items: [
                'Check travel advisories for your destination country',
                'Register with your embassy before traveling',
                'Stay in well-populated, tourist-friendly areas',
                'Avoid traveling alone in unfamiliar areas at night',
                'Keep emergency numbers saved in your phone',
                'Share your itinerary with trusted family/friends'
            ]
        },
        {
            icon: Users,
            title: 'Guide & Group Safety',
            items: [
                'All Voyagera guides are verified and background-checked',
                'Guides carry first aid certification and emergency training',
                'Maximum group sizes ensure personalized attention',
                'Tours include regular safety briefings',
                'Emergency contacts are shared before each activity',
                'Report any safety concerns immediately'
            ]
        },
        {
            icon: Lock,
            title: 'Personal Security',
            items: [
                'Keep valuables in hotel safes, not in luggage',
                'Use hotel safes or money belts for important documents',
                'Avoid displaying expensive jewelry, cameras, or cash',
                'Travel with copies of important documents separately',
                'Use ATMs in secure locations during daylight',
                'Be aware of common scams in your destination'
            ]
        },
        {
            icon: Smartphone,
            title: 'Digital Safety',
            items: [
                'Use VPN on public WiFi networks',
                'Avoid accessing banking on public networks',
                'Keep your phone charged and backup chargers handy',
                'Share real-time location with trusted contacts',
                'Use strong, unique passwords for travel accounts',
                'Enable two-factor authentication on important apps'
            ]
        },
        {
            icon: AlertCircle,
            title: 'Health & Wellness',
            items: [
                'Check vaccination requirements for your destination',
                'Carry travel health insurance (we recommend it!)',
                'Pack prescription medications in original containers',
                'Stay hydrated and accustomed to local food gradually',
                'Wear sunscreen and stay protected from elements',
                'Know location of nearest medical facilities'
            ]
        },
        {
            icon: Phone,
            title: 'Emergency Response',
            items: [
                'Save emergency numbers: Local police, ambulance, embassy',
                'Contact Voyagera support immediately in any emergency',
                'Voyagera support line: +1 (555) 987-6543 (24/7)',
                'Our support can arrange medical help or evacuation',
                'Never hesitate to seek help from local authorities',
                'Document all incidents for insurance claims'
            ]
        }
    ];
    const beforeYouGo = [
        'Get travel insurance (highly recommended)',
        'Check visa and passport requirements',
        'Inform your bank of travel dates',
        'Make copies of important documents',
        'Download offline maps and guides',
        'Share itinerary with family/friends'
    ];
    const duringYourTrip = [
        'Stay aware of your surroundings',
        'Keep daily contact with trusted contacts',
        'Follow guide instructions carefully',
        'Stay with your group during activities',
        'Keep valuables secure at all times',
        'Trust your instincts about people and places'
    ];
    return (<div className="min-h-screen pt-24 pb-16">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="max-w-3xl mx-auto text-center mb-12">
          <div className="inline-flex items-center gap-2 glass rounded-full px-6 py-3 mb-6 border border-sapphire/30">
            <AlertTriangle className="h-5 w-5 text-sapphire"/>
            <span className="text-sm font-medium">Travel Safety</span>
          </div>
          <h1 className="text-4xl md:text-5xl font-bold mb-4 bg-gradient-to-r from-sapphire-light to-emerald-light bg-clip-text text-transparent font-haglos">
            Safety Guidelines
          </h1>
          <p className="text-lg text-muted-foreground">
            Your safety is our top priority. Here's what you need to know.
          </p>
        </div>

        {/* Important Notice */}
        <Card className="max-w-3xl mx-auto mb-12 glass border-amber-500/20 bg-amber-500/5">
          <CardContent className="p-6 flex gap-4">
            <AlertTriangle className="h-6 w-6 text-amber-600 flex-shrink-0 mt-0.5"/>
            <div>
              <p className="font-semibold text-foreground mb-2">Travel Advisory</p>
              <p className="text-muted-foreground text-sm">
                Always check your government's official travel advisories and health recommendations before booking. Safety conditions can change.
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Preparation Sections */}
        <div className="grid md:grid-cols-2 gap-6 mb-16 max-w-3xl mx-auto">
          <Card className="glass border-sapphire/20">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CheckCircle className="h-5 w-5 text-emerald"/>
                Before You Go
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-3">
                {beforeYouGo.map((item, index) => (<li key={index} className="flex items-start gap-3">
                    <div className="w-2 h-2 bg-sapphire rounded-full mt-2 flex-shrink-0"/>
                    <span className="text-sm text-muted-foreground">{item}</span>
                  </li>))}
              </ul>
            </CardContent>
          </Card>

          <Card className="glass border-emerald/20">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CheckCircle className="h-5 w-5 text-sapphire"/>
                During Your Trip
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-3">
                {duringYourTrip.map((item, index) => (<li key={index} className="flex items-start gap-3">
                    <div className="w-2 h-2 bg-emerald rounded-full mt-2 flex-shrink-0"/>
                    <span className="text-sm text-muted-foreground">{item}</span>
                  </li>))}
              </ul>
            </CardContent>
          </Card>
        </div>

        {/* Safety Tips Grid */}
        <div className="mb-16">
          <h2 className="text-3xl font-bold mb-8 text-center">Safety Tips by Category</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {safetyTips.map((tip, index) => {
            const Icon = tip.icon;
            return (<Card key={index} className="glass border-sapphire/20 hover:border-sapphire/40 transition-all">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-lg">
                      <div className="w-10 h-10 bg-gradient-to-br from-sapphire to-emerald rounded-lg flex items-center justify-center">
                        <Icon className="h-5 w-5 text-white"/>
                      </div>
                      {tip.title}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-2">
                      {tip.items.map((item, idx) => (<li key={idx} className="flex items-start gap-2 text-sm text-muted-foreground">
                          <span className="text-sapphire mt-1">•</span>
                          <span>{item}</span>
                        </li>))}
                    </ul>
                  </CardContent>
                </Card>);
        })}
          </div>
        </div>

        {/* Guide Standards */}
        <div className="mb-16 max-w-3xl mx-auto">
          <h2 className="text-3xl font-bold mb-8">Our Guide Standards</h2>
          <div className="space-y-4">
            <Card className="glass border-sapphire/20">
              <CardContent className="p-6">
                <h3 className="font-semibold mb-3 flex items-center gap-2">
                  <CheckCircle className="h-5 w-5 text-emerald"/>
                  Rigorous Background Checks
                </h3>
                <p className="text-muted-foreground text-sm">
                  All guides undergo comprehensive background verification and reference checks before being certified.
                </p>
              </CardContent>
            </Card>

            <Card className="glass border-sapphire/20">
              <CardContent className="p-6">
                <h3 className="font-semibold mb-3 flex items-center gap-2">
                  <CheckCircle className="h-5 w-5 text-emerald"/>
                  Professional Certifications
                </h3>
                <p className="text-muted-foreground text-sm">
                  First aid, CPR, wilderness training, and local certification are required for all guides on specific tour types.
                </p>
              </CardContent>
            </Card>

            <Card className="glass border-sapphire/20">
              <CardContent className="p-6">
                <h3 className="font-semibold mb-3 flex items-center gap-2">
                  <CheckCircle className="h-5 w-5 text-emerald"/>
                  Ongoing Training
                </h3>
                <p className="text-muted-foreground text-sm">
                  Guides complete annual safety training and are kept current on destination changes and best practices.
                </p>
              </CardContent>
            </Card>

            <Card className="glass border-sapphire/20">
              <CardContent className="p-6">
                <h3 className="font-semibold mb-3 flex items-center gap-2">
                  <CheckCircle className="h-5 w-5 text-emerald"/>
                  Rating & Review System
                </h3>
                <p className="text-muted-foreground text-sm">
                  You can view verified ratings from previous travelers before booking with any guide on our platform.
                </p>
              </CardContent>
            </Card>

            <Card className="glass border-sapphire/20">
              <CardContent className="p-6">
                <h3 className="font-semibold mb-3 flex items-center gap-2">
                  <CheckCircle className="h-5 w-5 text-emerald"/>
                  Safety Equipment & Insurance
                </h3>
                <p className="text-muted-foreground text-sm">
                  All guides carry appropriate safety equipment and maintain professional liability insurance.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Emergency Contacts */}
        <div className="max-w-3xl mx-auto mb-16">
          <h2 className="text-3xl font-bold mb-8">Emergency Contacts</h2>
          <div className="grid md:grid-cols-2 gap-6">
            <Card className="glass border-sapphire/20">
              <CardContent className="p-6 text-center">
                <Phone className="h-8 w-8 text-sapphire mx-auto mb-4"/>
                <h3 className="font-semibold mb-2">Voyagera 24/7 Support</h3>
                <p className="text-muted-foreground text-sm mb-4">Available anytime, anywhere</p>
                <p className="text-lg font-bold text-sapphire">+1 (555) 987-6543</p>
              </CardContent>
            </Card>

            <Card className="glass border-emerald/20">
              <CardContent className="p-6 text-center">
                <AlertTriangle className="h-8 w-8 text-emerald mx-auto mb-4"/>
                <h3 className="font-semibold mb-2">Local Emergency</h3>
                <p className="text-muted-foreground text-sm mb-4">Varies by country</p>
                <p className="text-sm font-medium">
                  USA: 911 | Europe: 112 | Asia: Check locally
                </p>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* CTA */}
        <div className="max-w-2xl mx-auto">
          <Card className="glass border-sapphire/20 bg-gradient-to-br from-sapphire/10 to-emerald/10">
            <CardContent className="p-8 text-center">
              <h3 className="text-2xl font-bold mb-3">Travel Prepared & Protected</h3>
              <p className="text-muted-foreground mb-6">
                Review our travel insurance options to ensure complete protection on your adventure.
              </p>
              <Button className="bg-gradient-to-r from-sapphire to-emerald hover:from-sapphire-dark hover:to-emerald-dark text-white rounded-xl px-8 cursor-pointer">
                Get Travel Insurance
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>);
}
