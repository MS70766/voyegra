import { useEffect, useRef, useState } from 'react';
import { BookOpen, Camera, MapPin, HelpCircle, Users, Star, Compass, Globe } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
const infoCards = [
    {
        id: 1,
        icon: BookOpen,
        title: 'Travel Brochures',
        description: 'Comprehensive destination guides with local insights and hidden gems',
        gradient: 'from-blue/20 to-blue/5',
        iconColor: 'text-blue'
    },
    {
        id: 2,
        icon: Camera,
        title: 'Virtual Tours',
        description: 'Immersive 360° experiences of destinations before you visit',
        gradient: 'from-sky/20 to-sky/5',
        iconColor: 'text-sky'
    },
    {
        id: 3,
        icon: MapPin,
        title: 'Expert Tips',
        description: 'Local recommendations from certified travel experts',
        gradient: 'from-navy/20 to-navy/5',
        iconColor: 'text-navy'
    },
    {
        id: 4,
        icon: HelpCircle,
        title: 'Travel FAQ',
        description: 'Quick answers to common travel questions and concerns',
        gradient: 'from-light-blue/20 to-light-blue/5',
        iconColor: 'text-blue'
    }
];
const statsCards = [
    {
        icon: Globe,
        number: '180+',
        label: 'Countries Covered',
        description: 'Worldwide destinations'
    },
    {
        icon: Users,
        number: '50K+',
        label: 'Happy Travelers',
        description: 'Satisfied customers'
    },
    {
        icon: Star,
        number: '4.9',
        label: 'Average Rating',
        description: 'Customer satisfaction'
    },
    {
        icon: Compass,
        number: '24/7',
        label: 'Support Available',
        description: 'Always here to help'
    }
];
export function EnhancedVisitorInfoSection() {
    const [visibleCards, setVisibleCards] = useState([]);
    const [visibleStats, setVisibleStats] = useState(false);
    const sectionRef = useRef(null);
    const statsRef = useRef(null);
    useEffect(() => {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    if (entry.target === sectionRef.current) {
                        const cardElements = entry.target.querySelectorAll('[data-card-id]');
                        cardElements.forEach((card, index) => {
                            setTimeout(() => {
                                const cardId = parseInt(card.getAttribute('data-card-id') || '0');
                                setVisibleCards((prev) => [...new Set([...prev, cardId])]);
                            }, index * 200);
                        });
                    }
                    if (entry.target === statsRef.current) {
                        setVisibleStats(true);
                    }
                }
            });
        }, { threshold: 0.2 });
        if (sectionRef.current)
            observer.observe(sectionRef.current);
        if (statsRef.current)
            observer.observe(statsRef.current);
        return () => {
            if (sectionRef.current)
                observer.unobserve(sectionRef.current);
            if (statsRef.current)
                observer.unobserve(statsRef.current);
        };
    }, []);
    return (<section className="py-24 relative overflow-hidden">
      {/* Background Gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-beige via-background to-soft-white"/>
      
      {/* Decorative Elements */}
      <div className="absolute top-20 right-20 w-72 h-72 bg-teal/5 rounded-full blur-3xl max-w-[90vw] pointer-events-none"/>
      <div className="absolute bottom-20 left-20 w-96 h-96 bg-coral/5 rounded-full blur-3xl max-w-[90vw] pointer-events-none"/>

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative">
        {/* Header */}
        <div className="text-center mb-20">
          <div className="inline-flex items-center gap-2 bg-blue/10 rounded-full px-4 py-2 mb-6">
            <Compass className="h-4 w-4 text-blue"/>
            <span className="text-sm font-medium text-blue">Your Travel Companion</span>
          </div>
          <h2 className="font-heading text-4xl md:text-6xl font-semibold mb-6 text-foreground">
            Visitor Information Center
          </h2>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto leading-relaxed font-body">
            Everything you need to plan your perfect journey, curated by travel experts 
            and powered by AI recommendations
          </p>
        </div>

        {/* Info Cards Grid */}
        <div ref={sectionRef} className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-20">
          {infoCards.map((card) => {
            const Icon = card.icon;
            const isVisible = visibleCards.includes(card.id);
            return (<Card key={card.id} data-card-id={card.id} className={`group cursor-pointer border-0 bg-gradient-to-br ${card.gradient} backdrop-blur-sm transition-all duration-700 hover:shadow-2xl hover:-translate-y-2 ${isVisible
                    ? 'opacity-100 translate-y-0'
                    : 'opacity-0 translate-y-12'}`}>
                <CardContent className="p-8">
                  <div className="flex items-start gap-6">
                    <div className={`flex-shrink-0 w-16 h-16 rounded-2xl bg-gradient-to-br from-white to-gray-50 flex items-center justify-center group-hover:scale-110 transition-all duration-300 shadow-lg`}>
                      <Icon className={`h-8 w-8 ${card.iconColor}`}/>
                    </div>
                    
                    <div className="flex-1">
                      <h3 className="font-heading text-2xl font-semibold text-foreground mb-3 group-hover:text-blue transition-colors">
                        {card.title}
                      </h3>
                      
                      <p className="text-muted-foreground leading-relaxed font-body">
                        {card.description}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>);
        })}
        </div>

        {/* Stats Section */}
        <div ref={statsRef} className={`glass rounded-3xl p-8 md:p-12 border-0 shadow-2xl transition-all duration-1000 ${visibleStats ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {statsCards.map((stat, index) => {
            const Icon = stat.icon;
            return (<div key={index} className={`text-center transition-all duration-700 delay-${index * 100}`} style={{ transitionDelay: visibleStats ? `${index * 100}ms` : '0ms' }}>
                  <div className="w-16 h-16 mx-auto mb-4 bg-gradient-to-br from-navy to-sky rounded-2xl flex items-center justify-center shadow-lg">
                    <Icon className="h-8 w-8 text-white"/>
                  </div>
                  <div className="font-heading text-4xl font-bold text-foreground mb-2">
                    {stat.number}
                  </div>
                  <div className="font-semibold text-foreground mb-1">
                    {stat.label}
                  </div>
                  <div className="text-sm text-muted-foreground font-body">
                    {stat.description}
                  </div>
                </div>);
        })}
          </div>
        </div>
      </div>
    </section>);
}
