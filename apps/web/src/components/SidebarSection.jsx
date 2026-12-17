import { Button } from '@/components/ui/button';
export function SidebarSection() {
    const discoverImages = [
        "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?ixlib=rb-4.0.3&auto=format&fit=crop&w=200&q=80",
        "https://images.unsplash.com/photo-1518548419970-58e3b4079ab2?ixlib=rb-4.0.3&auto=format&fit=crop&w=200&q=80",
        "https://images.unsplash.com/photo-1544735716-392fe2489ffa?ixlib=rb-4.0.3&auto=format&fit=crop&w=200&q=80",
        "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?ixlib=rb-4.0.3&auto=format&fit=crop&w=200&q=80"
    ];
    return (<section className="bg-gradient-to-br from-red-500 via-red-600 to-orange-500 min-h-screen relative overflow-hidden">
      {/* Decorative Elements */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -translate-y-32 translate-x-32"/>
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-orange-400/20 rounded-full translate-y-48 -translate-x-48"/>
      
      <div className="container mx-auto px-6 lg:px-12 py-20">
        <div className="grid lg:grid-cols-5 gap-12 items-start min-h-screen">
          {/* Mobile Mockup */}
          <div className="lg:col-span-2 flex justify-center">
            <div className="relative">
              {/* Phone Frame */}
              <div className="w-full max-w-[18rem] h-[480px] sm:h-[600px] mx-auto bg-gray-900 rounded-[3rem] p-2">
                <div className="w-full h-full bg-white rounded-[2.5rem] overflow-hidden relative">
                  {/* Status Bar */}
                  <div className="h-6 bg-gray-100"/>
                  
                  {/* Content */}
                  <div className="p-4 space-y-4">
                    {/* Header */}
                    <div className="flex items-center justify-between">
                      <h3 className="font-semibold text-gray-900">Cappadocia</h3>
                      <div className="w-6 h-6 bg-red-500 rounded-full"/>
                    </div>
                    
                    {/* Main Image */}
                    <div className="h-48 bg-gray-200 rounded-xl overflow-hidden">
                      <img src="https://images.unsplash.com/photo-1606719467692-1d1e2d2fe2ad?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80" alt="Cappadocia mobile view" className="w-full h-full object-cover"/>
                    </div>
                    
                    {/* Description */}
                    <p className="text-sm text-gray-600 leading-relaxed">
                      Offers an outstanding landscape; with a fascinating history throughout 
                      cult and civilizations...
                    </p>
                    
                    {/* Thumbnail Grid */}
                    <div className="grid grid-cols-3 gap-2">
                      {discoverImages.slice(0, 3).map((img, index) => (<div key={index} className="aspect-square rounded-lg overflow-hidden">
                          <img src={img} alt={`Thumb ${index}`} className="w-full h-full object-cover"/>
                        </div>))}
                    </div>
                    
                    {/* Visitor Information */}
                    <div className="bg-gray-50 rounded-xl p-4">
                      <h4 className="font-semibold text-sm mb-3">Visitor Information Center</h4>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {['Tourism Portal', 'Tourism Guidance', 'Monument', 'Museum'].map((item, index) => (<div key={index} className="text-center">
                            <div className="w-8 h-8 bg-blue-100 rounded-lg mx-auto mb-1"/>
                            <span className="text-xs text-gray-600">{item}</span>
                          </div>))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Discover Turkey Section */}
          <div className="lg:col-span-3 space-y-8 text-white">
            <div>
              <h2 className="font-playfair text-4xl lg:text-6xl mb-6">
                Discover Turkey
              </h2>
              <p className="text-white/90 text-lg leading-relaxed max-w-2xl">
                Experience the rich cultural heritage, stunning landscapes, and warm hospitality 
                that makes Turkey a unique destination for travelers from around the world.
              </p>
            </div>

            {/* Image Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {discoverImages.map((img, index) => (<div key={index} className="aspect-[4/3] rounded-xl overflow-hidden hover:scale-105 transition-transform duration-300 cursor-pointer">
                  <img src={img} alt={`Discover Turkey ${index + 1}`} className="w-full h-full object-cover"/>
                </div>))}
            </div>

            {/* CTA */}
            <div className="pt-8">
              <Button className="bg-white text-red-600 hover:bg-gray-100 px-8 py-3 rounded-full text-lg font-medium">
                Explore All Destinations
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>);
}
