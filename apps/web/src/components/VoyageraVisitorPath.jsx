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

function getInitialOrbitSize() {
    if (typeof window === 'undefined') return 800;
    return Math.max(260, Math.min(800, window.innerWidth - 16));
}

export function VoyageraVisitorPath() {
    const [visibleItems, setVisibleItems] = useState([]);
    const [hoveredItem, setHoveredItem] = useState(null);
    const [hasAnimated, setHasAnimated] = useState(false);
    const [orbitSize, setOrbitSize] = useState(getInitialOrbitSize);
    const sectionRef = useRef(null);
    const orbitRef = useRef(null);
    const hideTimeoutRef = useRef(null);

    const clearHideTimeout = () => {
        if (hideTimeoutRef.current) {
            window.clearTimeout(hideTimeoutRef.current);
            hideTimeoutRef.current = null;
        }
    };

    const handleMouseEnter = (_e, id) => {
        if (orbitSize < 520) return;
        clearHideTimeout();
        setHoveredItem(id);
    };

    const handleMouseLeave = () => {
        clearHideTimeout();
        hideTimeoutRef.current = window.setTimeout(() => {
            setHoveredItem(null);
        }, 150);
    };

    useEffect(() => {
        const el = orbitRef.current;
        if (!el) return;
        const updateSize = (width) => {
            const clamped = Math.max(260, Math.min(800, Math.round(width)));
            setOrbitSize((prev) => (prev === clamped ? prev : clamped));
        };
        updateSize(el.getBoundingClientRect().width);

        if (typeof ResizeObserver !== 'undefined') {
            const ro = new ResizeObserver((entries) => {
                const width = entries[0]?.contentRect?.width;
                if (width) updateSize(width);
            });
            ro.observe(el);
            return () => ro.disconnect();
        }
        const onResize = () => updateSize(el.getBoundingClientRect().width);
        window.addEventListener('resize', onResize);
        window.addEventListener('orientationchange', onResize);
        return () => {
            window.removeEventListener('resize', onResize);
            window.removeEventListener('orientationchange', onResize);
        };
    }, []);

    useEffect(() => {
        const node = sectionRef.current;
        const timers = [];
        const observer = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting && !hasAnimated) {
                    setHasAnimated(true);
                    pathItems.forEach((_, index) => {
                        const t = window.setTimeout(() => {
                            setVisibleItems((prev) => [...new Set([...prev, index + 1])]);
                        }, index * 55);
                        timers.push(t);
                    });
                }
            });
        }, { threshold: 0.05, rootMargin: '0px' });
        if (node) {
            observer.observe(node);
        }
        return () => {
            timers.forEach((t) => window.clearTimeout(t));
            if (node) {
                observer.unobserve(node);
            }
        };
    }, [hasAnimated]);

    // Guard against unexpected programmatic scroll-to-top shortly after mount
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
            if (!userInteracted && !restored && window.scrollY === 0) {
                restored = true;
                window.scrollTo({ top: initialScroll, left: 0, behavior: 'auto' });
            }
        };
        window.addEventListener('scroll', onScroll, { passive: true });
        const timeout = setTimeout(() => {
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

    // Proportional geometry: matches original 800px / 280px radius / 160px circle / 128px hub on desktop
    const isCompact = orbitSize < 520;
    const nodeSize = Math.round(Math.max(70, Math.min(160, orbitSize * (isCompact ? 0.235 : 0.215))));
    const edgePad = isCompact ? 3 : 8;
    const radius = Math.min(280, Math.max(85, Math.floor(orbitSize / 2 - nodeSize / 2 - edgePad)));
    const hubSize = Math.round(Math.max(66, Math.min(128, orbitSize * (isCompact ? 0.215 : 0.175))));
    const svgRadius = (radius / orbitSize) * 800;
    const nodeLabelSize = isCompact ? `${Math.max(7.5, Math.min(10.5, nodeSize * 0.105)).toFixed(1)}px` : undefined;
    const hubLabelSize = isCompact ? `${Math.max(7.5, Math.min(11, hubSize * 0.105)).toFixed(1)}px` : undefined;

    return (
        <section ref={sectionRef} className="scroll-mt-24 pt-20 pb-24 md:py-24 relative z-0 overflow-hidden" style={{ minHeight: '100vh' }}>
            {/* Static Background */}
            <div className="absolute inset-0 bg-gradient-to-b from-background via-background/98 to-background" />

            {/* Decorative Elements */}
            <div className="absolute top-20 right-20 w-80 h-80 bg-gradient-to-r from-sapphire/5 to-emerald/5 rounded-full blur-3xl max-w-[90vw] pointer-events-none" />
            <div className="absolute bottom-20 left-20 w-96 h-96 bg-gradient-to-r from-emerald/5 to-sapphire/5 rounded-full blur-3xl max-w-[90vw] pointer-events-none" />

            <div className="container mx-auto px-2 sm:px-6 lg:px-8 relative z-10">
                {/* Header */}
                <div className="text-center mb-10 sm:mb-14 md:mb-20 px-2">
                    <div className="relative z-10 inline-flex items-center gap-2 glass rounded-full px-5 py-2.5 sm:px-6 sm:py-3 mb-6 sm:mb-8 border border-sapphire/30">
                        <Navigation className="h-4 w-4 sm:h-5 sm:w-5 text-sapphire" />
                        <span className="text-xs sm:text-sm font-medium bg-gradient-to-r from-sapphire-light to-emerald-light bg-clip-text text-transparent">
                            Your Journey Pathway
                        </span>
                    </div>
                    <h2 className="font-haglos text-3xl sm:text-5xl md:text-7xl font-bold mb-5 sm:mb-8 bg-gradient-to-r from-sapphire-light to-emerald-light bg-clip-text text-transparent">
                        VISITOR'S PATH
                    </h2>
                    <p className="text-base sm:text-xl text-muted-foreground max-w-3xl mx-auto leading-relaxed">
                        Navigate through our comprehensive travel ecosystem with AI-powered recommendations
                        and expert guidance at every step of your journey
                    </p>
                </div>

                {/* Circular Path Layout (strictly square so SVG octagon always aligns with circles) */}
                <div ref={orbitRef} className="relative w-full max-w-[800px] aspect-square mx-auto">
                    {/* SVG Connecting Lines */}
                    <svg
                        className="absolute inset-0 w-full h-full z-0 pointer-events-none"
                        viewBox="0 0 800 800"
                        
                    >
                        {pathItems.map((_, index) => {
                            const angle = (index * 360) / pathItems.length;
                            const nextAngle = ((index + 1) * 360) / pathItems.length;
                            const centerX = 400;
                            const centerY = 400;
                            const x1 = centerX + svgRadius * Math.cos((angle - 90) * Math.PI / 180);
                            const y1 = centerY + svgRadius * Math.sin((angle - 90) * Math.PI / 180);
                            const x2 = centerX + svgRadius * Math.cos((nextAngle - 90) * Math.PI / 180);
                            const y2 = centerY + svgRadius * Math.sin((nextAngle - 90) * Math.PI / 180);
                            return (
                                <line
                                    key={index}
                                    x1={x1}
                                    y1={y1}
                                    x2={x2}
                                    y2={y2}
                                    stroke="url(#gradient)"
                                    strokeWidth={isCompact ? '4' : '3'}
                                    strokeDasharray="10,5"
                                    className={`transition-all duration-1000 ${visibleItems.includes(index + 1) ? 'opacity-60 animate-dash' : 'opacity-0'}`}
                                />
                            );
                        })}
                        <defs>
                            <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="0%">
                                <stop offset="0%" stopColor="hsl(220, 91%, 55%)" />
                                <stop offset="50%" stopColor="hsl(160, 84%, 39%)" />
                                <stop offset="100%" stopColor="hsl(220, 91%, 55%)" />
                            </linearGradient>
                        </defs>
                    </svg>

                    {/* Circular Items */}
                    {pathItems.map((item, index) => {
                        const Icon = item.icon;
                        const angle = (index * 360) / pathItems.length;
                        const isVisible = visibleItems.includes(item.id);
                        return (
                            <Link
                                key={item.id}
                                to={item.href}
                                className={`absolute cursor-pointer group transition-all duration-300 no-underline ${isVisible
                                    ? 'opacity-100 scale-100 pointer-events-auto'
                                    : 'opacity-0 scale-50 pointer-events-none'}`}
                                style={{
                                    width: `${nodeSize}px`,
                                    height: `${nodeSize}px`,
                                    zIndex: 20,
                                    left: '50%',
                                    top: '50%',
                                    transform: `translate(-50%, -50%) rotate(${angle}deg) translateY(${-radius}px) rotate(${-angle}deg) ${hoveredItem === item.id ? 'scale(1.1)' : 'scale(1)'}`,
                                    transitionDelay: '0ms'
                                }}
                                onMouseEnter={(e) => handleMouseEnter(e, item.id)}
                                onMouseLeave={handleMouseLeave}
                            >
                                <div className={`w-full h-full rounded-full bg-gradient-to-br ${item.color} ${isCompact ? 'p-[2px]' : 'p-1'} shadow-2xl`}>
                                    <div className="w-full h-full rounded-full glass flex flex-col items-center justify-center border border-white/20 px-1 overflow-hidden">
                                        <Icon className={`${isCompact ? 'h-4 w-4 mb-0.5' : 'h-8 w-8 md:h-10 md:w-10 mb-1 md:mb-2'} text-white shrink-0 group-hover:scale-110 transition-transform duration-300`} />
                                        <span
                                            className={`${isCompact ? 'leading-[1.08] tracking-tight' : 'text-xs md:text-sm leading-tight'} font-medium text-white text-center px-0.5 break-words`}
                                            style={nodeLabelSize ? { fontSize: nodeLabelSize } : undefined}
                                        >
                                            {item.title}
                                        </span>
                                    </div>
                                </div>
                            </Link>
                        );
                    })}

                    {/* Summary hover boxes (desktop/tablet only so mobile taps navigate cleanly) */}
                    {!isCompact && pathItems.map((item, index) => {
                        const angle = (index * 360) / pathItems.length;
                        const show = hoveredItem === item.id;
                        return (
                            <Link
                                key={`box-${item.id}`}
                                to={item.href}
                                onMouseEnter={() => {
                                    clearHideTimeout();
                                    setHoveredItem(item.id);
                                }}
                                onMouseLeave={handleMouseLeave}
                                className={`absolute glass rounded-lg p-4 border border-sapphire/20 shadow-lg transition-all duration-300 no-underline text-inherit ${show ? 'opacity-100 scale-100 pointer-events-auto cursor-pointer' : 'opacity-0 scale-95 pointer-events-none'}`}
                                style={{
                                    zIndex: 40,
                                    left: '50%',
                                    top: '50%',
                                    width: Math.min(320, Math.max(220, orbitSize * 0.36)),
                                    transform: `translate(-50%, -50%) rotate(${angle}deg) translateY(${-radius + 40}px) rotate(${-angle}deg)`
                                }}
                            >
                                <h4 className="font-semibold mb-1">{item.title}</h4>
                                <p className="text-sm text-muted-foreground mb-1">{item.description}</p>
                            </Link>
                        );
                    })}

                    {/* Center Hub */}
                    <div
                        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-10"
                        style={{ width: `${hubSize}px`, height: `${hubSize}px` }}
                    >
                        <div className={`w-full h-full rounded-full bg-gradient-to-br from-sapphire via-emerald to-sapphire-dark ${isCompact ? 'p-[2px]' : 'p-1'} shadow-2xl`}>
                            <div className="w-full h-full rounded-full glass flex items-center justify-center border border-white/30 px-1 overflow-hidden">
                                <div className="text-center">
                                    <Globe className={`${isCompact ? 'h-5 w-5 mb-0.5' : 'h-8 w-8 md:h-10 md:w-10 mb-1'} text-white mx-auto`} />
                                    <span
                                        className={`${isCompact ? 'leading-none' : 'text-xs md:text-sm'} font-haglos font-bold text-white block`}
                                        style={hubLabelSize ? { fontSize: hubLabelSize } : undefined}
                                    >
                                        VOYAGERA
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Bottom CTA */}
                <div className="text-center mt-8 sm:mt-12 md:mt-16 px-2">
                    <p className="text-base sm:text-lg text-muted-foreground mb-6">
                        Click on any circle to explore that feature in detail
                    </p>
                    <div className="flex flex-wrap justify-center gap-3 sm:gap-4">
                        <div className="glass rounded-full px-5 py-2.5 sm:px-6 sm:py-3 border border-sapphire/30">
                            <span className="text-xs sm:text-sm text-sapphire font-medium">AI-Powered</span>
                        </div>
                        <div className="glass rounded-full px-5 py-2.5 sm:px-6 sm:py-3 border border-emerald/30">
                            <span className="text-xs sm:text-sm text-emerald font-medium">Expert Curated</span>
                        </div>
                        <div className="glass rounded-full px-5 py-2.5 sm:px-6 sm:py-3 border border-sapphire/30">
                            <span className="text-xs sm:text-sm text-sapphire-light font-medium">Personalized</span>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}