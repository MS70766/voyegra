import { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, Search, MapPin } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
const slides = [
    {
        id: 1,
        image: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?ixlib=rb-4.0.3&auto=format&fit=crop&w=2070&q=80',
        title: 'Discover Paradise',
        subtitle: 'Explore breathtaking destinations around the globe',
        cta: 'Start Your Journey'
    },
    {
        id: 2,
        image: 'https://images.unsplash.com/photo-1544735716-392fe2489ffa?ixlib=rb-4.0.3&auto=format&fit=crop&w=2070&q=80',
        title: 'Mountain Adventures',
        subtitle: 'Experience the majesty of towering peaks and pristine wilderness',
        cta: 'Book Your Guide'
    },
    {
        id: 3,
        image: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?ixlib=rb-4.0.3&auto=format&fit=crop&w=2073&q=80',
        title: 'Tropical Escapes',
        subtitle: 'Relax on pristine beaches with crystal clear waters',
        cta: 'Find Paradise'
    },
    {
        id: 4,
        image: 'https://images.unsplash.com/photo-1513475382585-d06e58bcb0e0?ixlib=rb-4.0.3&auto=format&fit=crop&w=2070&q=80',
        title: 'Cultural Journeys',
        subtitle: 'Immerse yourself in rich traditions and ancient wonders',
        cta: 'Explore Culture'
    }
];
export function HeroSection() {
    const [currentSlide, setCurrentSlide] = useState(0);
    const [searchQuery, setSearchQuery] = useState('');
    useEffect(() => {
        const timer = setInterval(() => {
            setCurrentSlide((prev) => (prev + 1) % slides.length);
        }, 5000);
        return () => clearInterval(timer);
    }, []);
    const nextSlide = () => {
        setCurrentSlide((prev) => (prev + 1) % slides.length);
    };
    const prevSlide = () => {
        setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length);
    };
    return (<section className="relative h-screen overflow-hidden">
      {/* Background Slides */}
      <div className="absolute inset-0">
        {slides.map((slide, index) => (<div key={slide.id} className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${index === currentSlide ? 'opacity-100' : 'opacity-0'}`}>
            <img src={slide.image} alt={slide.title} className="w-full h-full object-cover"/>
            <div className="absolute inset-0 bg-black/30"/>
          </div>))}
      </div>

      {/* Content Overlay */}
      <div className="relative z-10 h-full flex items-center justify-center">
        <div className="container mx-auto px-4 text-center text-white">
          <div className="max-w-4xl mx-auto">
            <h1 className="text-3xl sm:text-5xl md:text-7xl font-bold mb-6 opacity-0 animate-[fadeInUp_1s_ease_0.5s_forwards]">
              {slides[currentSlide].title}
            </h1>
            <p className="text-xl md:text-2xl mb-8 opacity-0 animate-[fadeInUp_1s_ease_0.7s_forwards]">
              {slides[currentSlide].subtitle}
            </p>

            {/* Search Bar */}
            <div className="max-w-2xl mx-auto mb-8 opacity-0 animate-[fadeInUp_1s_ease_0.9s_forwards]">
              <div className="flex gap-2 p-2 bg-white/10 backdrop-blur-md rounded-full border border-white/20">
                <div className="flex-1 flex items-center gap-2 px-4">
                  <MapPin className="h-5 w-5 text-white/70"/>
                  <Input placeholder="Where do you want to go?" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="border-0 bg-transparent text-white placeholder:text-white/70 focus-visible:ring-0"/>
                </div>
                <Button size="lg" className="rounded-full bg-primary hover:bg-primary/90">
                  <Search className="h-5 w-5 mr-2"/>
                  Search
                </Button>
              </div>
            </div>

            {/* CTA Button */}
            <div className="opacity-0 animate-[fadeInUp_1s_ease_1.1s_forwards]">
              <Button size="lg" className="bg-gradient-to-r from-primary to-accent hover:from-primary/90 hover:to-accent/90 text-white px-8 py-4 text-lg rounded-full shadow-2xl">
                {slides[currentSlide].cta}
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Arrows */}
      <Button variant="ghost" size="icon" onClick={prevSlide} className="absolute left-4 top-1/2 -translate-y-1/2 z-20 w-12 h-12 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-white hover:bg-white/20">
        <ChevronLeft className="h-6 w-6"/>
      </Button>
      <Button variant="ghost" size="icon" onClick={nextSlide} className="absolute right-4 top-1/2 -translate-y-1/2 z-20 w-12 h-12 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-white hover:bg-white/20">
        <ChevronRight className="h-6 w-6"/>
      </Button>

      {/* Slide Indicators */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-20 flex space-x-3">
        {slides.map((_, index) => (<button key={index} onClick={() => setCurrentSlide(index)} className={`w-3 h-3 rounded-full transition-all duration-300 ${index === currentSlide
                ? 'bg-white scale-125'
                : 'bg-white/50 hover:bg-white/75'}`}/>))}
      </div>

      {/* Scroll Indicator */}
      <div className="absolute bottom-8 right-8 z-20 animate-bounce">
        <div className="w-6 h-10 border-2 border-white/50 rounded-full flex justify-center">
          <div className="w-1 h-3 bg-white/70 rounded-full mt-2 animate-pulse"/>
        </div>
      </div>
    </section>);
}
