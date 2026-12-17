import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Camera, Users, HelpCircle, Sparkles, Map, Navigation, Globe } from 'lucide-react';
const pathItems = [
    {
        id: 1,
        icon: Sparkles,
        title: 'AI Recommendations',
        description: 'Powered by advanced AI algorithms to suggest personalized destinations',
        color: 'from-sapphire to-sapphire-light',
        href: '/ai-recommendations'
    },
    {
        id: 2,
        icon: BookOpen,
        title: 'Travel Brochures',
        description: 'Comprehensive destination guides with local insights and hidden gems',
        color: 'from-emerald to-emerald-light',
        href: '/brochures'
    },
    {
        id: 3,
        icon: Camera,
        title: 'Virtual Tours',
        description: 'Immersive 360° experiences of destinations before you visit',
        color: 'from-sapphire-dark to-sapphire',
        href: '/virtual-tours'
    },
    {
        id: 4,
        icon: Users,
        title: 'Expert Tips',
        description: 'Local recommendations from certified travel experts',
        color: 'from-emerald-dark to-emerald',
        href: '/expert-tips'
    },
    {
        id: 5,
        icon: HelpCircle,
        title: 'Travel FAQ',
        description: 'Quick answers to common travel questions and concerns',
        color: 'from-sapphire-light to-emerald-light',
        href: '/faq'
    },
    {
        id: 6,
        icon: Map,
        title: 'Interactive Maps',
        description: 'Explore destinations with detailed interactive mapping',
        color: 'from-emerald to-sapphire',
        href: '/maps'
    },
    {
        id: 7,
        icon: Navigation,
        title: 'Route Planning',
        description: 'Optimize your travel routes with smart planning tools',
        color: 'from-sapphire to-emerald-dark',
        href: '/route-planning'
    },
    {
        id: 8,
        icon: Globe,
        title: 'Global Insights',
        description: 'Real-time information about destinations worldwide',
        color: 'from-emerald-light to-sapphire-dark',
        href: '/global-insights'
    }
];
export function VoyageraVisitorPath() {
    const [visibleItems, setVisibleItems] = useState([]);
    const [hoveredItem, setHoveredItem] = useState(null);
    const [hasAnimated, setHasAnimated] = useState(false);
    const sectionRef = useRef(null);
    const hideTimeoutRef = useRef(null);
    const clearHideTimeout = () => {
        if (hideTimeoutRef.current) {
            window.clearTimeout(hideTimeoutRef.current);
            hideTimeoutRef.current = null;
        }
    };
    const handleMouseEnter = (_e, id) => {
        clearHideTimeout();
        setHoveredItem(id);
    };
    const handleMouseLeave = () => {
        // delay hide to allow quick movement
        clearHideTimeout();
        hideTimeoutRef.current = window.setTimeout(() => {
            setHoveredItem(null);
        }, 150);
    };
    useEffect(() => {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting && !hasAnimated) {
                    // Only trigger animation once when first entering the section
                    setHasAnimated(true);
                    pathItems.forEach((_, index) => {
                        setTimeout(() => {
                            setVisibleItems((prev) => [...new Set([...prev, index + 1])]);
                        }, index * 150);
                    });
                }
            });
        }, { threshold: 0.05, rootMargin: '0px' });
        if (sectionRef.current) {
            observer.observe(sectionRef.current);
        }
        return () => {
            if (sectionRef.current) {
                observer.unobserve(sectionRef.current);
            }
        };
    }, [hasAnimated]);
    // Guard against unexpected programmatic scroll-to-top that can be triggered
    // indirectly by other components or browser behavior during animations.
    useEffect(() => {
        const initialScroll = typeof window !== 'undefined' ? window.scrollY : 0;
        let userInteracted = false;
        let restored = false;
        const markUser = () => {
            userInteracted = true;
        };
        window.addEventListener('wheel', markUser, { passive: true });
        window.addEventListener('touchstart', markUser, { passive: true });
        window.addEventListener('pointerdown', markUser, { passive: true });
        window.addEventListener('keydown', markUser);
        const onScroll = () => {
            // If page was programmatically scrolled to top (0) shortly after this
            // section mounted and there was no user interaction, restore previous scroll.
            if (!userInteracted && !restored && window.scrollY === 0) {
                restored = true;
                // Use instant jump to avoid re-triggering smooth scroll behaviors
                window.scrollTo({ top: initialScroll, left: 0, behavior: 'auto' });
            }
        };
        window.addEventListener('scroll', onScroll, { passive: true });
        // Give a short window where we consider the automatic jump likely to happen
        const timeout = setTimeout(() => {
            // After this timeout we no longer guard against restoring scroll
            userInteracted = true;
        }, 4000);
        return () => {
            clearTimeout(timeout);
            window.removeEventListener('wheel', markUser);
            window.removeEventListener('touchstart', markUser);
            window.removeEventListener('pointerdown', markUser);
            window.removeEventListener('keydown', markUser);
            window.removeEventListener('scroll', onScroll);
        };
    }, []);
    return (<section ref={sectionRef} className="scroll-mt-24 py-16 md:py-24 relative z-0 overflow-hidden" style={{ minHeight: '100vh' }}>
      {/* Static Background */}
      <div className="absolute inset-0 bg-gradient-to-b from-background via-background/98 to-background"/>

      {/* Decorative Elements */}
      <div className="absolute top-20 right-20 w-80 h-80 bg-gradient-to-r from-sapphire/5 to-emerald/5 rounded-full blur-3xl max-w-[90vw] pointer-events-none"/>
      <div className="absolute bottom-20 left-20 w-96 h-96 bg-gradient-to-r from-emerald/5 to-sapphire/5 rounded-full blur-3xl max-w-[90vw] pointer-events-none"/>

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Header */}
        <div className="text-center mb-20">
          <div className="relative z-10 inline-flex items-center gap-2 glass rounded-full px-6 py-3 mb-8 border border-sapphire/30">
            <Navigation className="h-5 w-5 text-sapphire"/>
            <span className="text-sm font-medium bg-gradient-to-r from-sapphire-light to-emerald-light bg-clip-text text-transparent">
              Your Journey Pathway
            </span>
          </div>
          <h2 className="font-haglos text-3xl sm:text-5xl md:text-7xl font-bold mb-8 bg-gradient-to-r from-sapphire-light to-emerald-light bg-clip-text text-transparent">
            VISITOR'S PATH
          </h2>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto leading-relaxed">
            Navigate through our comprehensive travel ecosystem with AI-powered recommendations 
            and expert guidance at every step of your journey
          </p>
        </div>

        {/* Circular Path Layout */}
        <div className="relative max-w-6xl mx-auto">
          {/* SVG Connecting Lines */}
          <svg className="absolute inset-0 w-full h-full z-0 pointer-events-none" viewBox="0 0 800 800" style={{ filter: 'drop-shadow(0 0 10px rgba(59, 130, 246, 0.3))' }}>
            {pathItems.map((_, index) => {
            const angle = (index * 360) / pathItems.length;
            const nextAngle = ((index + 1) * 360) / pathItems.length;
            const radius = typeof window !== 'undefined' && window.innerWidth < 768 ? 200 : 280;
            const centerX = 400;
            const centerY = 400;
            const x1 = centerX + radius * Math.cos((angle - 90) * Math.PI / 180);
            const y1 = centerY + radius * Math.sin((angle - 90) * Math.PI / 180);
            const x2 = centerX + radius * Math.cos((nextAngle - 90) * Math.PI / 180);
            const y2 = centerY + radius * Math.sin((nextAngle - 90) * Math.PI / 180);
            return (<line key={index} x1={x1} y1={y1} x2={x2} y2={y2} stroke="url(#gradient)" strokeWidth="3" strokeDasharray="10,5" className={`transition-all duration-1000 ${visibleItems.includes(index + 1) ? 'opacity-60 animate-dash' : 'opacity-0'}`}/>);
        })}
            <defs>
              <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="hsl(220, 91%, 55%)"/>
                <stop offset="50%" stopColor="hsl(160, 84%, 39%)"/>
                <stop offset="100%" stopColor="hsl(220, 91%, 55%)"/>
              </linearGradient>
            </defs>
          </svg>

          {/* Circular Items */}
          <div className="relative h-[380px] sm:h-[520px] md:h-[680px] lg:h-[760px] flex items-center justify-center">
            {pathItems.map((item, index) => {
            const Icon = item.icon;
            const angle = (index * 360) / pathItems.length;
            const radius = typeof window !== 'undefined' && window.innerWidth < 768 ? 200 : 280;
            const isVisible = visibleItems.includes(item.id);
            return (<Link key={item.id} to={item.href} className={`absolute w-24 h-24 sm:w-32 sm:h-32 md:w-40 md:h-40 cursor-pointer group transition-all duration-700 no-underline ${isVisible
                    ? 'opacity-100 scale-100 pointer-events-auto'
                    : 'opacity-0 scale-50 pointer-events-none'}`} style={{
                    zIndex: 20,
                    left: '50%',
                    top: '50%',
                    transform: `
                      translate(-50%, -50%)
                      rotate(${angle}deg)
                      translateY(${-radius}px)
                      rotate(${-angle}deg)
                      ${hoveredItem === item.id ? 'scale(1.1)' : 'scale(1)'}
                    `,
                    transitionDelay: isVisible ? `${index * 200}ms` : '0ms'
                }} onMouseEnter={(e) => handleMouseEnter(e, item.id)} onMouseLeave={handleMouseLeave}>
                  <div className={`w-full h-full rounded-full bg-gradient-to-br ${item.color} p-1 shadow-2xl`}>
                    <div className="w-full h-full rounded-full glass flex flex-col items-center justify-center border border-white/20">
                      <Icon className="h-6 w-6 sm:h-8 sm:w-8 md:h-10 md:w-10 text-white mb-1 md:mb-2 group-hover:scale-110 transition-transform duration-300"/>
                      <span className="text-xs sm:text-xs md:text-sm font-medium text-white text-center leading-tight px-1">
                        {item.title}
                      </span>
                    </div>
                  </div>
                </Link>);
        })}

            {/* Summary boxes rendered behind circles (lower z-index) */}
            {pathItems.map((item, index) => {
            const angle = (index * 360) / pathItems.length;
            const radius = typeof window !== 'undefined' && window.innerWidth < 768 ? 200 : 280;
            const show = hoveredItem === item.id;
            return (<Link key={`box-${item.id}`} to={item.href} onMouseEnter={() => { clearHideTimeout(); setHoveredItem(item.id); }} onMouseLeave={handleMouseLeave} className={`absolute glass rounded-lg p-4 border border-sapphire/20 shadow-lg transition-all duration-300 no-underline text-inherit ${show ? 'opacity-100 scale-100 pointer-events-auto cursor-pointer' : 'opacity-0 scale-95 pointer-events-none'}`} style={{
                    zIndex: 40,
                    left: '50%',
                    top: '50%',
                    width: Math.min(340, Math.max(240, (typeof window !== 'undefined' ? window.innerWidth : 800) * 0.28)),
                    transform: `translate(-50%, -50%) rotate(${angle}deg) translateY(${-radius + 40}px) rotate(${-angle}deg)`,
                }}>
                  <h4 className="font-semibold mb-1">{item.title}</h4>
                  <p className="text-sm text-muted-foreground mb-3">{item.description}</p>
                </Link>);
        })}
          </div>

          {/* Center Hub */}
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 z-10">
            <div className="w-24 h-24 md:w-32 md:h-32 rounded-full bg-gradient-to-br from-sapphire via-emerald to-sapphire-dark p-1 shadow-2xl">
              <div className="w-full h-full rounded-full glass flex items-center justify-center border border-white/30">
                <div className="text-center">
                  <Globe className="h-8 w-8 md:h-10 md:w-10 text-white mx-auto mb-1"/>
                  <span className="text-xs md:text-sm font-haglos font-bold text-white">
                    VOYAGERA
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom CTA */}
        <div className="text-center mt-20">
          <p className="text-lg text-muted-foreground mb-6">
            Click on any circle to explore that feature in detail
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <div className="glass rounded-full px-6 py-3 border border-sapphire/30">
              <span className="text-sm text-sapphire font-medium">AI-Powered</span>
            </div>
            <div className="glass rounded-full px-6 py-3 border border-emerald/30">
              <span className="text-sm text-emerald font-medium">Expert Curated</span>
            </div>
            <div className="glass rounded-full px-6 py-3 border border-sapphire/30">
              <span className="text-sm text-sapphire-light font-medium">Personalized</span>
            </div>
          </div>
        </div>
      </div>

    </section>);
}
