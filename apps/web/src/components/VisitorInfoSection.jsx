import { useEffect, useRef, useState } from 'react';
import { BookOpen, Camera, MapPin, HelpCircle, Plane, Hotel, Users, Star } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
const infoCards = [
    {
        id: 1,
        icon: BookOpen,
        title: 'Travel Brochures',
        description: 'Download comprehensive guides for your next adventure',
        color: 'from-ocean to-primary',
        delay: '0ms'
    },
    {
        id: 2,
        icon: Camera,
        title: 'Virtual Tours',
        description: 'Experience destinations before you visit with 360° tours',
        color: 'from-forest to-accent',
        delay: '200ms'
    },
    {
        id: 3,
        icon: MapPin,
        title: 'Travel Tips',
        description: 'Expert advice from seasoned travelers and locals',
        color: 'from-sunset to-coral',
        delay: '400ms'
    },
    {
        id: 4,
        icon: HelpCircle,
        title: 'FAQ',
        description: 'Get answers to commonly asked travel questions',
        color: 'from-primary to-ocean',
        delay: '600ms'
    },
    {
        id: 5,
        icon: Plane,
        title: 'Flight Deals',
        description: 'Find the best flight prices and exclusive offers',
        color: 'from-coral to-sunset',
        delay: '800ms'
    },
    {
        id: 6,
        icon: Hotel,
        title: 'Accommodation',
        description: 'Discover unique stays from luxury resorts to cozy B&Bs',
        color: 'from-accent to-forest',
        delay: '1000ms'
    },
    {
        id: 7,
        icon: Users,
        title: 'Group Travel',
        description: 'Plan unforgettable trips with friends and family',
        color: 'from-primary to-coral',
        delay: '1200ms'
    },
    {
        id: 8,
        icon: Star,
        title: 'Premium Services',
        description: 'Exclusive perks and personalized travel planning',
        color: 'from-ocean to-accent',
        delay: '1400ms'
    }
];
export function VisitorInfoSection() {
    const [visibleCards, setVisibleCards] = useState([]);
    const sectionRef = useRef(null);
    useEffect(() => {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    const cardElements = entry.target.querySelectorAll('[data-card-id]');
                    cardElements.forEach((card, index) => {
                        setTimeout(() => {
                            const cardId = parseInt(card.getAttribute('data-card-id') || '0');
                            setVisibleCards((prev) => [...new Set([...prev, cardId])]);
                        }, index * 200);
                    });
                }
            });
        }, { threshold: 0.1 });
        if (sectionRef.current) {
            observer.observe(sectionRef.current);
        }
        return () => {
            if (sectionRef.current) {
                observer.unobserve(sectionRef.current);
            }
        };
    }, []);
    return (<section ref={sectionRef} className="py-24 bg-gradient-to-br from-background via-muted/30 to-background">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold mb-6 bg-gradient-to-r from-ocean to-forest bg-clip-text text-transparent">
            Visitor Information Center
          </h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Everything you need to plan your perfect journey, all in one place
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {infoCards.map((card) => {
            const Icon = card.icon;
            const isVisible = visibleCards.includes(card.id);
            return (<Card key={card.id} data-card-id={card.id} className={`travel-card group cursor-pointer border-0 bg-gradient-to-br ${card.color} p-0.5 transition-all duration-700 ${isVisible
                    ? 'opacity-100 translate-y-0'
                    : 'opacity-0 translate-y-12'}`} style={{
                    transitionDelay: isVisible ? card.delay : '0ms'
                }}>
                <CardContent className="bg-background rounded-[calc(var(--radius)-2px)] p-6 h-full">
                  <div className="text-center space-y-4">
                    <div className={`w-16 h-16 mx-auto rounded-full bg-gradient-to-br ${card.color} flex items-center justify-center group-hover:scale-110 transition-transform duration-300`}>
                      <Icon className="h-8 w-8 text-white"/>
                    </div>
                    
                    <h3 className="text-xl font-semibold text-foreground group-hover:text-primary transition-colors">
                      {card.title}
                    </h3>
                    
                    <p className="text-muted-foreground leading-relaxed">
                      {card.description}
                    </p>
                  </div>
                </CardContent>
              </Card>);
        })}
        </div>

        {/* Additional Information Bar */}
        <div className="mt-16 glass rounded-2xl p-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
            <div>
              <div className="text-3xl font-bold text-primary mb-2">50K+</div>
              <div className="text-muted-foreground">Happy Travelers</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-forest mb-2">200+</div>
              <div className="text-muted-foreground">Global Destinations</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-sunset mb-2">24/7</div>
              <div className="text-muted-foreground">Customer Support</div>
            </div>
          </div>
        </div>
      </div>
    </section>);
}
