import { useState, useEffect } from 'react';
export function NewHeroSection() {
    const [isLoaded, setIsLoaded] = useState(false);
    useEffect(() => {
        setIsLoaded(true);
    }, []);
    return (<section className="relative h-screen overflow-hidden">
      {/* Background Image */}
      <div className="absolute inset-0">
        <img src="https://images.unsplash.com/photo-1518548419970-58e3b4079ab2?ixlib=rb-4.0.3&auto=format&fit=crop&w=2070&q=80" alt="Dewata Bali Island Temple" className="w-full h-full object-cover"/>
        <div className="absolute inset-0 bg-black/20"/>
      </div>

      {/* Content Overlay */}
      <div className="relative z-10 h-full flex items-center justify-center">
        <div className="text-center text-white px-6 max-w-6xl mx-auto">
          <div className={`transition-all duration-1000 ease-out ${isLoaded
            ? 'opacity-100 translate-y-0'
            : 'opacity-0 translate-y-8'}`}>
            <h1 className="font-playfair text-3xl sm:text-5xl md:text-7xl lg:text-8xl font-normal italic leading-tight mb-8">
              Dewata{' '}
              <span className="block">
                Bali Island
              </span>
            </h1>
            <p className="text-lg md:text-xl font-light tracking-wide max-w-2xl mx-auto leading-relaxed">
              A magical mix of colorful culture,{' '}
              <br className="hidden md:block"/>
              friendly locals and stunning nature
            </p>
          </div>
        </div>
      </div>

      {/* Scroll Indicator */}
      <div className="absolute bottom-12 left-1/2 transform -translate-x-1/2 z-20">
        <div className="w-6 h-10 border-2 border-white/60 rounded-full flex justify-center">
          <div className="w-1 h-3 bg-white/80 rounded-full mt-2 animate-pulse"/>
        </div>
      </div>
    </section>);
}
