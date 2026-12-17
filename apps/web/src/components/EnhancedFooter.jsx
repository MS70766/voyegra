import { Link } from 'react-router-dom';
import { Facebook, Twitter, Instagram, Youtube, Mail, Phone, MapPin, Globe, Send, Heart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
export function EnhancedFooter() {
    return (<footer className="relative overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-br from-beige via-background to-soft-white dark:from-background dark:via-background dark:to-background"/>
      
      {/* Decorative Elements */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-br from-teal/5 to-coral/5 rounded-full blur-3xl max-w-[90vw] pointer-events-none"/>
      <div className="absolute bottom-0 left-0 w-80 h-80 bg-gradient-to-tr from-coral/5 to-teal/5 rounded-full blur-3xl max-w-[90vw] pointer-events-none"/>

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative">
        {/* Newsletter Section */}
        <div className="py-16 border-b border-border/30">
          <div className="max-w-3xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 bg-gradient-to-r from-blue/10 to-sky/10 rounded-full px-4 py-2 mb-6">
            <Send className="h-4 w-4 text-blue"/>
            <span className="text-sm font-medium bg-gradient-to-r from-navy to-blue bg-clip-text text-transparent">
              Stay Connected
            </span>
          </div>
            <h3 className="font-heading text-3xl md:text-4xl font-semibold mb-4 text-foreground">
              Discover Your Next Adventure
            </h3>
            <p className="text-muted-foreground mb-8 text-lg font-body leading-relaxed">
              Get exclusive travel deals, personalized recommendations, and insider tips 
              delivered directly to your inbox
            </p>
            <div className="flex flex-col sm:flex-row gap-3 max-w-lg mx-auto">
              <Input placeholder="Enter your email address" className="flex-1 h-12 rounded-xl border-border/50 bg-background/50 backdrop-blur-sm font-body"/>
              <Button className="h-12 bg-gradient-to-r from-navy to-sky hover:from-navy/90 hover:to-sky/90 text-white px-8 rounded-xl font-medium shadow-lg">
                <Send className="h-4 w-4 mr-2"/>
                Subscribe
              </Button>
            </div>
          </div>
        </div>

        {/* Main Footer Content */}
        <div className="py-16 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
          {/* Company Info */}
          <div className="lg:col-span-2 space-y-6">
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 bg-gradient-to-br from-navy to-sky rounded-xl flex items-center justify-center shadow-lg">
                <Globe className="h-7 w-7 text-white"/>
              </div>
              <div>
                <span className="text-2xl font-heading font-semibold bg-gradient-to-r from-navy to-blue bg-clip-text text-transparent">
                  TravelSphere
                </span>
                <div className="text-sm text-muted-foreground font-body">Global Discovery Platform</div>
              </div>
            </div>
            <p className="text-muted-foreground leading-relaxed max-w-md font-body">
              Your trusted companion for discovering extraordinary destinations worldwide. 
              We combine AI-powered recommendations with local expertise to create 
              unforgettable travel experiences.
            </p>
            <div className="flex space-x-2">
              <Button variant="ghost" size="icon" className="hover:bg-blue/10 hover:text-blue transition-all duration-300 rounded-xl">
                <Facebook className="h-5 w-5"/>
              </Button>
              <Button variant="ghost" size="icon" className="hover:bg-blue/10 hover:text-blue transition-all duration-300 rounded-xl">
                <Twitter className="h-5 w-5"/>
              </Button>
              <Button variant="ghost" size="icon" className="hover:bg-blue/10 hover:text-blue transition-all duration-300 rounded-xl">
                <Instagram className="h-5 w-5"/>
              </Button>
              <Button variant="ghost" size="icon" className="hover:bg-blue/10 hover:text-blue transition-all duration-300 rounded-xl">
                <Youtube className="h-5 w-5"/>
              </Button>
            </div>
          </div>

          {/* Quick Links */}
          <div className="space-y-6">
            <h4 className="font-heading text-lg font-semibold text-foreground">Explore</h4>
            <div className="space-y-3">
              <Link to="/destinations" className="block text-muted-foreground hover:text-blue transition-all duration-300 font-body">
                Destinations
              </Link>
              <Link to="/accommodation" className="block text-muted-foreground hover:text-blue transition-all duration-300 font-body">
                Accommodation
              </Link>
              <Link to="/flights" className="block text-muted-foreground hover:text-blue transition-all duration-300 font-body">
                Flight Tickets
              </Link>
              <Link to="/guides" className="block text-muted-foreground hover:text-blue transition-all duration-300 font-body">
                Guide Booking
              </Link>
              <Link to="/about" className="block text-muted-foreground hover:text-blue transition-all duration-300 font-body">
                About Us
              </Link>
            </div>
          </div>

          {/* Support & Legal */}
          <div className="space-y-6">
            <h4 className="font-heading text-lg font-semibold text-foreground">Support</h4>
            <div className="space-y-3">
              <div className="text-muted-foreground font-body">Help Center</div>
              <div className="text-muted-foreground font-body">Travel Insurance</div>
              <div className="text-muted-foreground font-body">Safety Guidelines</div>
              <Link to="/privacy" className="block text-muted-foreground hover:text-teal transition-all duration-300 font-body">
                Privacy Policy
              </Link>
              <Link to="/terms" className="block text-muted-foreground hover:text-teal transition-all duration-300 font-body">
                Terms of Service
              </Link>
            </div>
          </div>
        </div>

        {/* Contact Information */}
        <div className="py-12 border-t border-border/30">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-blue/10 rounded-xl flex items-center justify-center">
                <Mail className="h-6 w-6 text-blue"/>
              </div>
              <div>
                <div className="font-medium text-foreground font-body">Email Us</div>
                <div className="text-muted-foreground font-body">hello@travelsphere.com</div>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-sky/10 rounded-xl flex items-center justify-center">
                <Phone className="h-6 w-6 text-sky"/>
              </div>
              <div>
                <div className="font-medium text-foreground font-body">Call Us</div>
                <div className="text-muted-foreground font-body">+1 (555) 123-4567</div>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-navy/10 rounded-xl flex items-center justify-center">
                <MapPin className="h-6 w-6 text-navy"/>
              </div>
              <div>
                <div className="font-medium text-foreground font-body">Visit Us</div>
                <div className="text-muted-foreground font-body">San Francisco, CA</div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="py-8 border-t border-border/30">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="text-sm text-muted-foreground font-body">
              © 2024 TravelSphere. Made with{' '}
              <Heart className="inline h-4 w-4 text-coral fill-coral mx-1"/>
              for travelers worldwide.
            </div>
            <div className="flex items-center gap-6 text-sm">
              <Link to="/accessibility" className="text-muted-foreground hover:text-teal transition-colors font-body">
                Accessibility
              </Link>
              <Link to="/cookies" className="text-muted-foreground hover:text-teal transition-colors font-body">
                Cookie Settings
              </Link>
              <div className="text-muted-foreground font-body">
                🌍 English (US)
              </div>
            </div>
          </div>
        </div>
      </div>
    </footer>);
}
