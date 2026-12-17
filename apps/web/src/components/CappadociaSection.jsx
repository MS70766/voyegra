import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
export function CappadociaSection() {
    const thumbnails = [
        "https://images.unsplash.com/photo-1539650116574-75c0c6d0d405?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&q=80",
        "https://images.unsplash.com/photo-1588182788097-67e2b65b4e95?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&q=80",
        "https://images.unsplash.com/photo-1609137144813-7d9921338f24?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&q=80"
    ];
    return (<section className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 relative overflow-hidden">
      {/* Decorative Elements */}
      <div className="absolute top-20 right-20 w-72 h-72 bg-blue-500/10 rounded-full blur-3xl max-w-[90vw] pointer-events-none"/>
      <div className="absolute bottom-20 left-20 w-96 h-96 bg-orange-500/10 rounded-full blur-3xl max-w-[90vw] pointer-events-none"/>
      
      <div className="container mx-auto px-6 lg:px-12 py-20">
        <div className="grid lg:grid-cols-2 gap-12 items-center min-h-screen">
          {/* Left Content */}
          <div className="space-y-8">
            {/* Navigation Arrows */}
            <div className="flex items-center gap-4 mb-8">
              <Button variant="outline" size="icon" className="w-12 h-12 rounded-full border-white/20 text-white hover:bg-white/10">
                <ChevronLeft className="h-5 w-5"/>
              </Button>
              <Button variant="outline" size="icon" className="w-12 h-12 rounded-full border-white/20 text-white hover:bg-white/10">
                <ChevronRight className="h-5 w-5"/>
              </Button>
            </div>

            {/* Main Content */}
            <div className="space-y-6">
              <h2 className="font-playfair text-3xl sm:text-5xl lg:text-7xl text-white font-medium">
                Cappadocia
              </h2>
              
              <p className="text-white/80 text-lg leading-relaxed max-w-lg">
                Offers an outstanding landscape; with a fascinating history throughout 
                cult and civilizations. They like of this fascinating region, 
                with its spectacular geography and unique opportunities.
              </p>

              <Button className="bg-red-600 hover:bg-red-700 text-white px-8 py-3 rounded-full text-lg font-medium">
                Find Out More
              </Button>
            </div>

            {/* Thumbnail Images */}
            <div className="flex gap-4 mt-8">
              {thumbnails.map((thumb, index) => (<div key={index} className="w-20 h-20 rounded-lg overflow-hidden cursor-pointer hover:scale-105 transition-transform">
                  <img src={thumb} alt={`Cappadocia ${index + 1}`} className="w-full h-full object-cover"/>
                </div>))}
            </div>
          </div>

          {/* Right Image */}
          <div className="relative">
            <div className="relative h-[320px] sm:h-[460px] lg:h-[600px] rounded-2xl overflow-hidden">
              <img src="https://images.unsplash.com/photo-1606719467692-1d1e2d2fe2ad?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80" alt="Hot air balloons in Cappadocia" className="w-full h-full object-cover"/>
              
              {/* Floating Hot Air Balloon Pins */}
              <div className="absolute top-20 left-16 w-8 h-8 bg-blue-600 rounded-full border-4 border-white shadow-lg animate-bounce" style={{ animationDelay: '0s' }}/>
              <div className="absolute top-32 right-24 w-8 h-8 bg-orange-500 rounded-full border-4 border-white shadow-lg animate-bounce" style={{ animationDelay: '0.5s' }}/>
              <div className="absolute top-48 left-32 w-8 h-8 bg-purple-600 rounded-full border-4 border-white shadow-lg animate-bounce" style={{ animationDelay: '1s' }}/>
              <div className="absolute top-64 right-16 w-8 h-8 bg-green-500 rounded-full border-4 border-white shadow-lg animate-bounce" style={{ animationDelay: '1.5s' }}/>
              <div className="absolute top-80 left-20 w-8 h-8 bg-red-500 rounded-full border-4 border-white shadow-lg animate-bounce" style={{ animationDelay: '2s' }}/>
              <div className="absolute top-96 right-32 w-8 h-8 bg-yellow-500 rounded-full border-4 border-white shadow-lg animate-bounce" style={{ animationDelay: '2.5s' }}/>
            </div>
          </div>
        </div>
      </div>
    </section>);
}
