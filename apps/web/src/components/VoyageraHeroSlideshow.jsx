import { useState, useEffect, useRef } from 'react';
import { ChevronLeft, ChevronRight, Play, Pause } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/use-auth';
const destinations = [
    {
        id: 1,
        image: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?ixlib=rb-4.0.3&auto=format&fit=crop&w=2070&q=80',
        title: 'Santorini Dreams',
        description: 'Experience the magic of Greek islands with their iconic blue domes, pristine beaches, and breathtaking sunsets that paint the sky in brilliant oranges and purples.',
        location: 'Santorini, Greece',
        highlight: 'UNESCO World Heritage Site'
    },
    {
        id: 2,
        image: 'https://images.unsplash.com/photo-1544735716-392fe2489ffa?ixlib=rb-4.0.3&auto=format&fit=crop&w=2070&q=80',
        title: 'Alpine Adventures',
        description: 'Discover the majestic Swiss Alps where towering peaks meet crystal-clear lakes, offering world-class skiing, hiking, and mountain adventures year-round.',
        location: 'Swiss Alps, Switzerland',
        highlight: 'Adventure Paradise'
    },
    {
        id: 3,
        image: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?ixlib=rb-4.0.3&auto=format&fit=crop&w=2073&q=80',
        title: 'Tropical Paradise',
        description: 'Escape to the Maldives where pristine white beaches meet turquoise waters, luxury overwater bungalows provide ultimate relaxation in this tropical haven.',
        location: 'Maldives',
        highlight: 'Luxury Escape'
    },
    {
        id: 4,
        image: 'https://images.unsplash.com/photo-1513475382585-d06e58bcb0e0?ixlib=rb-4.0.3&auto=format&fit=crop&w=2070&q=80',
        title: 'Cultural Heritage',
        description: 'Journey through ancient Kyoto where traditional temples, serene gardens, and historic districts preserve centuries of Japanese culture and wisdom.',
        location: 'Kyoto, Japan',
        highlight: 'Cultural Immersion'
    },
    {
        id: 5,
        image: 'https://images.unsplash.com/photo-1518548419970-58e3b4079ab2?ixlib=rb-4.0.3&auto=format&fit=crop&w=2070&q=80',
        title: 'Ancient Wonders',
        description: 'Explore the mystical temples of Bali where ancient spirituality meets tropical beauty, creating an atmosphere of peace and wonder.',
        location: 'Bali, Indonesia',
        highlight: 'Spiritual Journey'
    }
];
export function VoyageraHeroSlideshow() {
    const [currentSlide, setCurrentSlide] = useState(0);
    const [isPlaying, setIsPlaying] = useState(true);
    const [isLoaded, setIsLoaded] = useState(false);
    const intervalRef = useRef(null);
    const navigate = useNavigate();
    const { isAuthenticated } = useAuth();
    useEffect(() => {
        setIsLoaded(true);
    }, []);
    useEffect(() => {
        if (isPlaying) {
            intervalRef.current = setInterval(() => {
                setCurrentSlide((prev) => (prev + 1) % destinations.length);
            }, 6000);
        }
        else {
            if (intervalRef.current) {
                clearInterval(intervalRef.current);
            }
        }
        return () => {
            if (intervalRef.current) {
                clearInterval(intervalRef.current);
            }
        };
    }, [isPlaying]);
    const nextSlide = () => {
        setCurrentSlide((prev) => (prev + 1) % destinations.length);
    };
    const prevSlide = () => {
        setCurrentSlide((prev) => (prev - 1 + destinations.length) % destinations.length);
    };
    const togglePlayPause = () => {
        setIsPlaying(!isPlaying);
    };
    return (<section className="relative h-screen overflow-hidden parallax-bg">
      {/* Background Images */}
      <div className="absolute inset-0">
        {destinations.map((destination, index) => (<div key={destination.id} className={`absolute inset-0 transition-all duration-1500 ease-in-out ${index === currentSlide ? 'opacity-100 scale-100' : 'opacity-0 scale-105'}`}>
            <img src={destination.image} alt={destination.title} className="w-full h-full object-cover"/>
            <div className="absolute inset-0 bg-gradient-to-b from-obsidian/40 via-transparent to-obsidian/70"/>
          </div>))}
      </div>

      {/* Content Overlay */}
      <div className="relative z-10 h-full flex items-center justify-center">
        <div className="container mx-auto px-6 text-center text-white">
          <div className="max-w-5xl mx-auto">
            {/* Location Badge */}
            <div className={`inline-flex items-center gap-2 glass rounded-full px-6 py-3 mb-8 transition-all duration-1000 ease-out ${isLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
              <div className="w-3 h-3 bg-emerald rounded-full animate-pulse"></div>
              <span className="text-sm font-medium">{destinations[currentSlide].location}</span>
              <span className="text-xs bg-sapphire/30 px-2 py-1 rounded-full">
                {destinations[currentSlide].highlight}
              </span>
            </div>

            {/* Main Heading */}
            <h1 className={`font-haglos text-4xl sm:text-6xl md:text-8xl lg:text-9xl font-bold mb-8 leading-tight transition-all duration-1000 ease-out delay-200 bg-gradient-to-r from-sapphire-light via-white to-emerald-light bg-clip-text text-transparent ${isLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
              {destinations[currentSlide].title}
            </h1>
            
            {/* Description */}
            <p className={`text-xl md:text-2xl font-light mb-12 leading-relaxed max-w-4xl mx-auto transition-all duration-1000 ease-out delay-400 ${isLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
              {destinations[currentSlide].description}
            </p>

            {/* CTA Buttons */}
            <div className={`flex flex-col sm:flex-row gap-6 justify-center transition-all duration-1000 ease-out delay-600 ${isLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
              <Button size="lg" onClick={() => {
            navigate(`/location?dest=${encodeURIComponent(destinations[currentSlide].title)}`);
        }} className="bg-gradient-to-r from-sapphire to-emerald hover:from-sapphire-dark hover:to-emerald-dark text-white px-10 py-6 text-lg rounded-2xl shadow-2xl font-medium cursor-pointer transform hover:scale-105 transition-all duration-300">
                Explore This Destination
              </Button>
              <Button variant="outline" size="lg" onClick={() => {
            navigate('/location');
        }} className="border-2 border-white/30 text-white hover:bg-white/10 glass px-10 py-6 text-lg rounded-2xl font-medium cursor-pointer transform hover:scale-105 transition-all duration-300">
                View All Destinations
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Controls */}
      <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 z-20 flex items-center gap-8">
        {/* Play/Pause Button */}
        <Button variant="ghost" size="icon" onClick={togglePlayPause} className="w-12 h-12 rounded-full glass border border-white/20 text-white hover:bg-white/20 cursor-pointer">
          {isPlaying ? <Pause className="h-5 w-5"/> : <Play className="h-5 w-5"/>}
        </Button>
        
        {/* Slide Indicators */}
        <div className="flex space-x-3">
          {destinations.map((_, index) => (<button key={index} onClick={() => setCurrentSlide(index)} className={`transition-all duration-500 rounded-full cursor-pointer ${index === currentSlide
                ? 'w-12 h-3 bg-gradient-to-r from-sapphire to-emerald'
                : 'w-3 h-3 bg-white/40 hover:bg-white/60'}`}/>))}
        </div>
      </div>

      {/* Navigation Arrows */}
      <Button variant="ghost" size="icon" onClick={prevSlide} className="absolute left-8 top-1/2 -translate-y-1/2 z-20 w-16 h-16 rounded-full glass border border-white/20 text-white hover:bg-white/20 shadow-2xl cursor-pointer">
        <ChevronLeft className="h-8 w-8"/>
      </Button>
      <Button variant="ghost" size="icon" onClick={nextSlide} className="absolute right-8 top-1/2 -translate-y-1/2 z-20 w-16 h-16 rounded-full glass border border-white/20 text-white hover:bg-white/20 shadow-2xl cursor-pointer">
        <ChevronRight className="h-8 w-8"/>
      </Button>

    </section>);
}
