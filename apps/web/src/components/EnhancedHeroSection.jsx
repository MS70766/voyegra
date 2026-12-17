import { useState, useEffect, useRef } from 'react';
import { ChevronLeft, ChevronRight, Search, MapPin, Play } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
const slides = [
    {
        id: 1,
        image: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?ixlib=rb-4.0.3&auto=format&fit=crop&w=2070&q=80',
        title: 'Discover Hidden Gems',
        subtitle: 'Uncover breathtaking destinations with personalized AI recommendations',
        cta: 'Explore Destinations',
        location: 'Santorini, Greece'
    },
    {
        id: 2,
        image: 'https://images.unsplash.com/photo-1544735716-392fe2489ffa?ixlib=rb-4.0.3&auto=format&fit=crop&w=2070&q=80',
        title: 'Mountain Adventures Await',
        subtitle: 'Experience the majesty of towering peaks with expert local guides',
        cta: 'Book Your Guide',
        location: 'Swiss Alps, Switzerland'
    },
    {
        id: 3,
        image: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?ixlib=rb-4.0.3&auto=format&fit=crop&w=2073&q=80',
        title: 'Tropical Paradise',
        subtitle: 'Escape to pristine beaches and crystal-clear waters',
        cta: 'Find Your Paradise',
        location: 'Maldives'
    },
    {
        id: 4,
        image: 'https://images.unsplash.com/photo-1513475382585-d06e58bcb0e0?ixlib=rb-4.0.3&auto=format&fit=crop&w=2070&q=80',
        title: 'Cultural Immersion',
        subtitle: 'Journey through ancient civilizations and timeless traditions',
        cta: 'Explore Heritage',
        location: 'Kyoto, Japan'
    }
];
export function EnhancedHeroSection() {
    const [currentSlide, setCurrentSlide] = useState(0);
    const [searchQuery, setSearchQuery] = useState('');
    const [isLoaded, setIsLoaded] = useState(false);
    const [scrollY, setScrollY] = useState(0);
    const heroRef = useRef(null);
    useEffect(() => {
        setIsLoaded(true);
        const handleScroll = () => {
            setScrollY(window.scrollY);
        };
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);
    useEffect(() => {
        const timer = setInterval(() => {
            setCurrentSlide((prev) => (prev + 1) % slides.length);
        }, 6000);
        return () => clearInterval(timer);
    }, []);
    const nextSlide = () => {
        setCurrentSlide((prev) => (prev + 1) % slides.length);
    };
    const prevSlide = () => {
        setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length);
    };
    const parallaxOffset = scrollY * 0.5;
    return (<section ref={heroRef} className="relative h-screen overflow-hidden">
      {/* Background Slides with Parallax */}
      <div className="absolute inset-0">
        {slides.map((slide, index) => (<div key={slide.id} className={`absolute inset-0 transition-all duration-1000 ease-in-out ${index === currentSlide ? 'opacity-100 scale-100' : 'opacity-0 scale-105'}`} style={{
                transform: `translateY(${parallaxOffset}px)`
            }}>
            <img src={slide.image} alt={slide.title} className="w-full h-[120%] object-cover"/>
            <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-black/20 to-black/40"/>
          </div>))}
      </div>

      {/* Content Overlay */}
      <div className="relative z-10 h-full flex items-center justify-center">
        <div className="container mx-auto px-6 text-center text-white">
          <div className="max-w-4xl mx-auto">
            {/* Location Badge */}
            <div className={`inline-flex items-center gap-2 bg-white/20 backdrop-blur-md rounded-full px-4 py-2 mb-6 transition-all duration-1000 ease-out ${isLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
              <MapPin className="h-4 w-4"/>
              <span className="text-sm font-medium">{slides[currentSlide].location}</span>
            </div>

            {/* Main Heading */}
            <h1 className={`font-heading text-3xl sm:text-5xl md:text-7xl lg:text-8xl font-semibold mb-6 leading-tight transition-all duration-1000 ease-out delay-200 ${isLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
              {slides[currentSlide].title}
            </h1>
            
            {/* Subtitle */}
            <p className={`text-xl md:text-2xl font-light mb-12 leading-relaxed max-w-3xl mx-auto transition-all duration-1000 ease-out delay-400 ${isLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
              {slides[currentSlide].subtitle}
            </p>

            {/* Search Bar */}
            <div className={`max-w-2xl mx-auto mb-8 transition-all duration-1000 ease-out delay-600 ${isLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
              <div className="flex gap-3 p-3 glass rounded-2xl border border-white/20 shadow-2xl">
                <div className="flex-1 flex items-center gap-3 px-4">
                  <MapPin className="h-5 w-5 text-white/70"/>
                  <Input placeholder="Where would you like to explore?" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="border-0 bg-transparent text-white placeholder:text-white/70 focus-visible:ring-0 text-lg"/>
                </div>
                <Button size="lg" className="bg-blue hover:bg-blue/90 text-white rounded-xl px-8 shadow-lg">
                  <Search className="h-5 w-5 mr-2"/>
                  Explore
                </Button>
              </div>
            </div>

            {/* CTA Buttons */}
            <div className={`flex flex-col sm:flex-row gap-4 justify-center transition-all duration-1000 ease-out delay-800 ${isLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
              <Button size="lg" className="bg-gradient-to-r from-navy to-sky hover:from-navy/90 hover:to-sky/90 text-white px-8 py-4 text-lg rounded-full shadow-2xl font-medium">
                {slides[currentSlide].cta}
              </Button>
              <Button variant="outline" size="lg" className="border-2 border-white/30 text-white hover:bg-white/10 backdrop-blur-md px-8 py-4 text-lg rounded-full font-medium">
                <Play className="h-5 w-5 mr-2"/>
                Watch Video
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Controls */}
      <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 z-20 flex items-center gap-6">
        {/* Slide Indicators */}
        <div className="flex space-x-3">
          {slides.map((_, index) => (<button key={index} onClick={() => setCurrentSlide(index)} className={`transition-all duration-300 rounded-full ${index === currentSlide
                ? 'w-8 h-3 bg-white'
                : 'w-3 h-3 bg-white/50 hover:bg-white/75'}`}/>))}
        </div>
      </div>

      {/* Navigation Arrows */}
      <Button variant="ghost" size="icon" onClick={prevSlide} className="absolute left-6 top-1/2 -translate-y-1/2 z-20 w-14 h-14 rounded-full glass border border-white/20 text-white hover:bg-white/20 shadow-xl">
        <ChevronLeft className="h-6 w-6"/>
      </Button>
      <Button variant="ghost" size="icon" onClick={nextSlide} className="absolute right-6 top-1/2 -translate-y-1/2 z-20 w-14 h-14 rounded-full glass border border-white/20 text-white hover:bg-white/20 shadow-xl">
        <ChevronRight className="h-6 w-6"/>
      </Button>

      {/* Scroll Indicator */}
      <div className="absolute bottom-8 right-8 z-20 animate-bounce">
        <div className="w-6 h-10 border-2 border-white/50 rounded-full flex justify-center backdrop-blur-sm">
          <div className="w-1 h-3 bg-white/70 rounded-full mt-2 animate-pulse"/>
        </div>
      </div>
    </section>);
}
