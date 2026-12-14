import { Building2, MapPin, Users, Plane, Camera, Mountain, Map, Compass, Car } from 'lucide-react';
const services = [
    {
        icon: Building2,
        title: 'Turkey Tourism Portal',
        description: 'Official tourism information'
    },
    {
        icon: MapPin,
        title: 'Tourism Guidance',
        description: 'Expert local guidance'
    },
    {
        icon: Users,
        title: 'Translation and Publication Programme',
        description: 'Multi-language support'
    },
    {
        icon: Mountain,
        title: 'Monument',
        description: 'Historical sites and monuments'
    },
    {
        icon: Car,
        title: 'Museum Pass',
        description: 'Access to cultural sites'
    },
    {
        icon: Compass,
        title: 'Promotions of Tourism Ministry',
        description: 'Special offers and deals'
    },
    {
        icon: Map,
        title: 'Virtual Tour',
        description: '360° virtual experiences'
    },
    {
        icon: Camera,
        title: 'Book Shop',
        description: 'Travel guides and books'
    },
    {
        icon: Plane,
        title: 'Gallery',
        description: 'Photo and video collections'
    }
];
export function NewVisitorInfoSection() {
    return (<section className="py-24 bg-white">
      <div className="container mx-auto px-6 lg:px-12">
        <div className="grid lg:grid-cols-12 gap-12 items-start">
          {/* Left Content */}
          <div className="lg:col-span-4 space-y-6">
            <div>
              <h2 className="text-4xl lg:text-5xl font-playfair text-gray-900 mb-4">
                Visitor Information Center
              </h2>
              <p className="text-gray-600 text-lg leading-relaxed">
                Get comprehensive information and guidance 
                about Turkey to complete your travel plans.
              </p>
            </div>
          </div>

          {/* Right Grid */}
          <div className="lg:col-span-8">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {services.map((service, index) => {
            const Icon = service.icon;
            return (<div key={index} className="group text-center space-y-4 p-6 rounded-xl hover:bg-gray-50 transition-all duration-300 cursor-pointer">
                    <div className="w-16 h-16 mx-auto bg-gray-100 rounded-xl flex items-center justify-center group-hover:bg-blue-100 transition-colors">
                      <Icon className="h-8 w-8 text-gray-700 group-hover:text-blue-600"/>
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900 text-sm mb-2 leading-tight">
                        {service.title}
                      </h3>
                      <p className="text-gray-500 text-xs leading-relaxed">
                        {service.description}
                      </p>
                    </div>
                  </div>);
        })}
            </div>
          </div>
        </div>
      </div>
    </section>);
}
