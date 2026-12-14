import { Heart, Globe, Users, Zap, Award, Leaf } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
export default function About() {
    const stats = [
        { number: '2.5M+', label: 'Happy Travelers', icon: Users },
        { number: '195+', label: 'Destinations', icon: Globe },
        { number: '50K+', label: 'Expert Guides', icon: Award },
        { number: '98%', label: 'Satisfaction Rate', icon: Zap }
    ];
    const team = [
        {
            name: 'Sarah Chen',
            role: 'Founder & CEO',
            bio: 'Former travel journalist with 15 years of industry experience. Passionate about making adventure accessible to everyone.'
        },
        {
            name: 'Marcus Williams',
            role: 'Chief Technology Officer',
            bio: 'AI specialist who built the recommendation engine. Believes technology should enhance human experiences, not replace them.'
        },
        {
            name: 'Amelia Patel',
            role: 'Head of Sustainability',
            bio: 'Environmental scientist dedicated to responsible tourism. Ensures every trip contributes positively to local communities.'
        },
        {
            name: 'James Rodriguez',
            role: 'Global Partnerships Director',
            bio: 'Connected with 10,000+ local guides and service providers. Builds relationships that benefit both travelers and communities.'
        }
    ];
    const partnerships = [
        'Global Environmental Fund',
        'Local Community Development Initiative',
        'International Travel Safety Board',
        'Sustainable Tourism Alliance',
        'World Wildlife Fund',
        'Fair Trade Travel Coalition'
    ];
    return (<div className="min-h-screen pt-24 pb-16">
      {/* Hero Section */}
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 mb-16">
        <div className="max-w-3xl mx-auto text-center">
          <h1 className="text-4xl md:text-5xl font-bold mb-6 bg-gradient-to-r from-sapphire-light to-emerald-light bg-clip-text text-transparent font-haglos">
            About Voyagera
          </h1>
          <p className="text-xl text-muted-foreground mb-8">
            Transforming how the world travels, one adventure at a time
          </p>
          <div className="h-1 w-20 bg-gradient-to-r from-sapphire to-emerald mx-auto rounded-full"></div>
        </div>
      </div>

      {/* Our Story */}
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 mb-16">
        <div className="max-w-4xl mx-auto">
          <div className="grid md:grid-cols-2 gap-8 items-center">
            <div>
              <h2 className="text-3xl font-bold mb-4 text-foreground">Our Story</h2>
              <p className="text-muted-foreground mb-4 leading-relaxed">
                Voyagera was born from a simple belief: travel should be accessible, authentic, and transformative for everyone. In 2018, our founder Sarah Chen noticed a gap in the market—existing platforms weren't connecting travelers with genuine local experiences.
              </p>
              <p className="text-muted-foreground mb-4 leading-relaxed">
                What started as a small project with 50 guides in Southeast Asia has grown into a global movement. Today, Voyagera connects millions of travelers with thousands of vetted local guides across 195 destinations.
              </p>
              <p className="text-muted-foreground leading-relaxed">
                Our AI-powered recommendation engine learns from every journey, continuously improving the personalization of travel suggestions. But at our core, we believe technology should enhance human connection, not replace it.
              </p>
            </div>
            <div className="bg-gradient-to-br from-sapphire/10 to-emerald/10 rounded-2xl p-8 glass border border-sapphire/20">
              <div className="space-y-6">
                {stats.map((stat, index) => {
            const Icon = stat.icon;
            return (<div key={index} className="flex items-start gap-4">
                      <div className="w-12 h-12 bg-gradient-to-br from-sapphire to-emerald rounded-lg flex items-center justify-center flex-shrink-0">
                        <Icon className="h-6 w-6 text-white"/>
                      </div>
                      <div>
                        <p className="text-2xl font-bold text-foreground">{stat.number}</p>
                        <p className="text-sm text-muted-foreground">{stat.label}</p>
                      </div>
                    </div>);
        })}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Our Mission & Values */}
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 mb-16">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl font-bold mb-12 text-center">Our Mission & Values</h2>
          <div className="grid md:grid-cols-3 gap-6">
            <Card className="glass border-sapphire/20 hover:border-sapphire/40 transition-all">
              <CardHeader>
                <div className="w-12 h-12 bg-gradient-to-br from-sapphire to-emerald rounded-lg flex items-center justify-center mb-4">
                  <Heart className="h-6 w-6 text-white"/>
                </div>
                <CardTitle>Authenticity</CardTitle>
              </CardHeader>
              <CardContent className="text-muted-foreground">
                We believe real travel happens when you connect with local experts who know their home better than anyone. Every experience is curated for genuine cultural immersion.
              </CardContent>
            </Card>

            <Card className="glass border-emerald/20 hover:border-emerald/40 transition-all">
              <CardHeader>
                <div className="w-12 h-12 bg-gradient-to-br from-emerald to-sapphire rounded-lg flex items-center justify-center mb-4">
                  <Leaf className="h-6 w-6 text-white"/>
                </div>
                <CardTitle>Sustainability</CardTitle>
              </CardHeader>
              <CardContent className="text-muted-foreground">
                We're committed to responsible tourism. 5% of all bookings support environmental and community projects. Every journey leaves destinations better than we found them.
              </CardContent>
            </Card>

            <Card className="glass border-sapphire/20 hover:border-sapphire/40 transition-all">
              <CardHeader>
                <div className="w-12 h-12 bg-gradient-to-br from-sapphire to-emerald rounded-lg flex items-center justify-center mb-4">
                  <Globe className="h-6 w-6 text-white"/>
                </div>
                <CardTitle>Accessibility</CardTitle>
              </CardHeader>
              <CardContent className="text-muted-foreground">
                Travel shouldn't be reserved for the wealthy. We work directly with local guides to offer competitive pricing while ensuring they earn fair wages.
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* Our Team */}
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 mb-16">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl font-bold mb-12 text-center">Meet Our Team</h2>
          <div className="grid md:grid-cols-2 gap-6">
            {team.map((member, index) => (<Card key={index} className="glass border-sapphire/20">
                <CardHeader>
                  <CardTitle className="text-xl">{member.name}</CardTitle>
                  <p className="text-sm text-sapphire font-medium">{member.role}</p>
                </CardHeader>
                <CardContent className="text-muted-foreground text-sm">
                  {member.bio}
                </CardContent>
              </Card>))}
          </div>
          <p className="text-center text-muted-foreground mt-8 text-sm">
            ...and a global team of 500+ passionate travel professionals across 6 continents
          </p>
        </div>
      </div>

      {/* Partnerships & Recognition */}
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 mb-16">
        <div className="max-w-4xl mx-auto">
          <div className="grid md:grid-cols-2 gap-12">
            <div>
              <h2 className="text-3xl font-bold mb-6">Our Partnerships</h2>
              <p className="text-muted-foreground mb-6">
                We believe in collective impact. Voyagera partners with leading organizations to ensure our travelers contribute positively to the world.
              </p>
              <div className="space-y-3">
                {partnerships.map((partner, index) => (<div key={index} className="flex items-center gap-3">
                    <div className="w-2 h-2 bg-sapphire rounded-full"></div>
                    <p className="text-foreground font-medium">{partner}</p>
                  </div>))}
              </div>
            </div>

            <div>
              <h2 className="text-3xl font-bold mb-6">Awards & Recognition</h2>
              <div className="space-y-4">
                <Card className="glass border-emerald/20">
                  <CardContent className="p-4">
                    <p className="font-semibold text-foreground">Best Travel Innovation Platform</p>
                    <p className="text-sm text-muted-foreground">World Travel Awards 2023</p>
                  </CardContent>
                </Card>
                <Card className="glass border-emerald/20">
                  <CardContent className="p-4">
                    <p className="font-semibold text-foreground">Sustainable Tourism Leader</p>
                    <p className="text-sm text-muted-foreground">Global Sustainable Tourism Council 2023</p>
                  </CardContent>
                </Card>
                <Card className="glass border-emerald/20">
                  <CardContent className="p-4">
                    <p className="font-semibold text-foreground">Most Trusted Travel Platform</p>
                    <p className="text-sm text-muted-foreground">Traveler's Choice 2024</p>
                  </CardContent>
                </Card>
                <Card className="glass border-emerald/20">
                  <CardContent className="p-4">
                    <p className="font-semibold text-foreground">Top 50 Travel Startups</p>
                    <p className="text-sm text-muted-foreground">Global Travel Tech Innovations 2024</p>
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Commitment to Sustainability */}
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 mb-16">
        <div className="max-w-4xl mx-auto bg-gradient-to-br from-emerald/10 to-sapphire/10 rounded-2xl p-8 glass border border-emerald/20">
          <h2 className="text-3xl font-bold mb-6 text-center">Our Sustainability Commitment</h2>
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <h3 className="font-semibold mb-3 flex items-center gap-2">
                <Leaf className="h-5 w-5 text-emerald"/>
                Environmental Impact
              </h3>
              <ul className="space-y-2 text-muted-foreground text-sm">
                <li>• Carbon-neutral by 2025</li>
                <li>• $5M+ invested in ecosystem conservation</li>
                <li>• Plastic-free travel programs</li>
                <li>• Renewable energy at all offices</li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold mb-3 flex items-center gap-2">
                <Users className="h-5 w-5 text-sapphire"/>
                Community Impact
              </h3>
              <ul className="space-y-2 text-muted-foreground text-sm">
                <li>• 50,000+ guides earning fair wages</li>
                <li>• $10M+ in direct community support</li>
                <li>• Educational programs for 5,000+ kids</li>
                <li>• Local business growth initiatives</li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* Culture & Values */}
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 mb-16">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl font-bold mb-12 text-center">Our Culture</h2>
          <p className="text-muted-foreground mb-8 leading-relaxed text-center">
            We're a team of adventurers, tech innovators, and travel enthusiasts united by a shared passion for responsible global exploration. Every member brings unique perspective from their own travel journey.
          </p>
          <div className="grid md:grid-cols-4 gap-4">
            <Card className="glass border-sapphire/20">
              <CardContent className="p-6 text-center">
                <p className="text-3xl font-bold text-sapphire mb-2">500+</p>
                <p className="text-sm text-muted-foreground">Team Members</p>
              </CardContent>
            </Card>
            <Card className="glass border-emerald/20">
              <CardContent className="p-6 text-center">
                <p className="text-3xl font-bold text-emerald mb-2">30+</p>
                <p className="text-sm text-muted-foreground">Countries</p>
              </CardContent>
            </Card>
            <Card className="glass border-sapphire/20">
              <CardContent className="p-6 text-center">
                <p className="text-3xl font-bold text-sapphire mb-2">98%</p>
                <p className="text-sm text-muted-foreground">Team Retention</p>
              </CardContent>
            </Card>
            <Card className="glass border-emerald/20">
              <CardContent className="p-6 text-center">
                <p className="text-3xl font-bold text-emerald mb-2">40</p>
                <p className="text-sm text-muted-foreground">Languages Spoken</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* Careers CTA */}
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 mb-16">
        <div className="max-w-3xl mx-auto">
          <Card className="glass border-sapphire/20 bg-gradient-to-br from-sapphire/10 to-emerald/10">
            <CardContent className="p-8 text-center">
              <h3 className="text-2xl font-bold mb-4">Join Our Team</h3>
              <p className="text-muted-foreground mb-6">
                Want to help us revolutionize global travel? We're always looking for passionate people in engineering, design, community management, and more.
              </p>
              <Button className="bg-gradient-to-r from-sapphire to-emerald hover:from-sapphire-dark hover:to-emerald-dark text-white rounded-xl px-8 cursor-pointer">
                View Open Positions
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Media & Press */}
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl font-bold mb-12 text-center">In The News</h2>
          <div className="grid md:grid-cols-3 gap-6">
            <Card className="glass border-sapphire/20 hover:border-sapphire/40 transition-all">
              <CardContent className="p-6">
                <p className="font-semibold text-sm text-sapphire mb-2">Forbes</p>
                <p className="font-bold text-foreground mb-2">The Future of Sustainable Travel</p>
                <p className="text-sm text-muted-foreground">How Voyagera is changing the travel industry one authentic experience at a time.</p>
              </CardContent>
            </Card>
            <Card className="glass border-emerald/20 hover:border-emerald/40 transition-all">
              <CardContent className="p-6">
                <p className="font-semibold text-sm text-emerald mb-2">TechCrunch</p>
                <p className="font-bold text-foreground mb-2">Travel AI Startup Voyagera Raises Series B</p>
                <p className="text-sm text-muted-foreground">$50 million in funding to expand to 200+ new destinations globally.</p>
              </CardContent>
            </Card>
            <Card className="glass border-sapphire/20 hover:border-sapphire/40 transition-all">
              <CardContent className="p-6">
                <p className="font-semibold text-sm text-sapphire mb-2">National Geographic</p>
                <p className="font-bold text-foreground mb-2">Responsible Travel Revolution</p>
                <p className="text-sm text-muted-foreground">Inside the platform connecting travelers with the world's most authentic guides.</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* Final CTA */}
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 mt-16">
        <div className="max-w-2xl mx-auto text-center">
          <h2 className="text-3xl font-bold mb-6">Ready to Start Your Journey?</h2>
          <p className="text-muted-foreground mb-8">
            Discover authentic travel experiences with Voyagera. Get personalized recommendations, connect with expert local guides, and make a positive impact on the destinations you love.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/ai-recommendations">
              <Button className="bg-gradient-to-r from-sapphire to-emerald hover:from-sapphire-dark hover:to-emerald-dark text-white rounded-xl px-8 cursor-pointer">
                Get AI Recommendations
              </Button>
            </Link>
            <Link to="/destinations">
              <Button variant="outline" className="rounded-xl cursor-pointer">
                Explore Destinations
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>);
}
