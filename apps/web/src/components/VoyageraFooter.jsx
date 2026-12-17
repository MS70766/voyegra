import { Link } from 'react-router-dom';
import { Mail, Instagram, Facebook, Twitter, Youtube, Globe, MapPin, Phone, Heart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
export function VoyageraFooter() {
    return (<footer className="relative overflow-hidden border-t border-sapphire/20">
      {/* Animated Background */}
      <div className="absolute inset-0 parallax-bg opacity-30"/>
      
      {/* Decorative Elements */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-br from-sapphire/5 to-emerald/5 rounded-full blur-3xl max-w-[90vw] pointer-events-none"/>
      <div className="absolute bottom-0 left-0 w-80 h-80 bg-gradient-to-tr from-emerald/5 to-sapphire/5 rounded-full blur-3xl max-w-[90vw] pointer-events-none"/>

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Newsletter Section */}
        <div className="py-16 border-b border-sapphire/20">
          <div className="max-w-3xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 glass rounded-full px-6 py-3 mb-8 border border-sapphire/30">
              <Globe className="h-5 w-5 text-sapphire"/>
              <span className="text-sm font-medium bg-gradient-to-r from-sapphire-light to-emerald-light bg-clip-text text-transparent">
                Join the Journey
              </span>
            </div>
            <h3 className="font-haglos text-3xl md:text-4xl font-bold mb-6 bg-gradient-to-r from-sapphire-light to-emerald-light bg-clip-text text-transparent">
              NEVER MISS AN ADVENTURE
            </h3>
            <p className="text-muted-foreground mb-8 text-lg leading-relaxed">
              Get exclusive travel deals, AI-powered destination recommendations, and insider tips 
              delivered directly to your inbox
            </p>
            <div className="flex flex-col sm:flex-row gap-4 max-w-lg mx-auto">
              <Input placeholder="Enter your email address" className="flex-1 h-14 rounded-xl border-sapphire/30 glass text-foreground placeholder:text-muted-foreground"/>
              <Button className="h-14 bg-gradient-to-r from-sapphire to-emerald hover:from-sapphire-dark hover:to-emerald-dark text-white px-8 rounded-xl font-medium shadow-lg cursor-pointer">
                Subscribe
              </Button>
            </div>
          </div>
        </div>

        {/* User Reviews Section */}
        <div className="py-16 border-b border-sapphire/20">
          <div className="text-center mb-12">
            <h3 className="font-haglos text-2xl font-bold mb-4 bg-gradient-to-r from-sapphire-light to-emerald-light bg-clip-text text-transparent">
              WHAT OUR TRAVELERS SAY
            </h3>
            <p className="text-muted-foreground">Join thousands of satisfied adventurers</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="glass rounded-xl p-6 border border-sapphire/20">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 bg-gradient-to-br from-sapphire to-emerald rounded-full flex items-center justify-center">
                  <span className="text-white font-bold text-sm">SK</span>
                </div>
                <div>
                  <div className="font-semibold text-foreground">Sarah Kim</div>
                  <div className="text-xs text-muted-foreground">Tokyo Explorer</div>
                </div>
              </div>
              <p className="text-sm text-muted-foreground leading-relaxed">
                "Voyagera's AI recommendations were spot-on! Found hidden gems in Tokyo I never would have discovered."
              </p>
            </div>
            <div className="glass rounded-xl p-6 border border-emerald/20">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 bg-gradient-to-br from-emerald to-sapphire rounded-full flex items-center justify-center">
                  <span className="text-white font-bold text-sm">MR</span>
                </div>
                <div>
                  <div className="font-semibold text-foreground">Mike Rodriguez</div>
                  <div className="text-xs text-muted-foreground">Adventure Seeker</div>
                </div>
              </div>
              <p className="text-sm text-muted-foreground leading-relaxed">
                "The platform made booking everything seamless. Best travel experience I've ever had!"
              </p>
            </div>
            <div className="glass rounded-xl p-6 border border-sapphire/20">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 bg-gradient-to-br from-sapphire-light to-emerald-light rounded-full flex items-center justify-center">
                  <span className="text-obsidian font-bold text-sm">ET</span>
                </div>
                <div>
                  <div className="font-semibold text-foreground">Emma Taylor</div>
                  <div className="text-xs text-muted-foreground">Digital Nomad</div>
                </div>
              </div>
              <p className="text-sm text-muted-foreground leading-relaxed">
                "Professional guides and perfect recommendations. Voyagera understands travelers like me!"
              </p>
            </div>
          </div>
        </div>

        {/* Main Footer Content */}
        <div className="py-16 grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-12">
          {/* Support & Legal - Moved to first position */}
          <div className="space-y-6">
            <h4 className="font-haglos text-lg font-bold text-foreground">SUPPORT</h4>
            <div className="space-y-3">
              <Link to="/help-center" className="block text-muted-foreground hover:text-sapphire transition-all duration-300 cursor-pointer">
                Help Center
              </Link>
              <Link to="/travel-insurance" className="block text-muted-foreground hover:text-emerald transition-all duration-300 cursor-pointer">
                Travel Insurance
              </Link>
              <Link to="/safety-guidelines" className="block text-muted-foreground hover:text-sapphire transition-all duration-300 cursor-pointer">
                Safety Guidelines
              </Link>
              <Link to="/about" className="block text-muted-foreground hover:text-emerald transition-all duration-300 cursor-pointer">
                About Us
              </Link>
              <Link to="/privacy" className="block text-muted-foreground hover:text-sapphire transition-all duration-300 cursor-pointer">
                Privacy Policy
              </Link>
              <Link to="/terms" className="block text-muted-foreground hover:text-emerald transition-all duration-300 cursor-pointer">
                Terms of Service
              </Link>
            </div>
          </div>

          {/* Quick Links */}
          <div className="space-y-6">
            <h4 className="font-haglos text-lg font-bold text-foreground">EXPLORE</h4>
            <div className="space-y-3">
              <Link to="/accommodation" className="block text-muted-foreground hover:text-sapphire transition-all duration-300 cursor-pointer">
                Accommodation
              </Link>
              <Link to="/guides" className="block text-muted-foreground hover:text-sapphire transition-all duration-300 cursor-pointer">
                Book Guide
              </Link>
              <Link to="/location" className="block text-muted-foreground hover:text-emerald transition-all duration-300 cursor-pointer">
                Location Map
              </Link>
              <Link to="/ai-recommendations" className="block text-muted-foreground hover:text-sapphire transition-all duration-300 cursor-pointer">
                AI Recommendations
              </Link>
              <Link to="/flights" className="block text-muted-foreground hover:text-emerald transition-all duration-300 cursor-pointer">
                Flight Tickets
              </Link>
            </div>
          </div>

          {/* Company Info */}
          <div className="lg:col-span-2 space-y-6">
            <div className="flex items-center space-x-4">
              <div className="relative">
                <div className="w-16 h-16 bg-gradient-to-br from-sapphire to-emerald rounded-2xl flex items-center justify-center shadow-lg">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-light to-sapphire-light flex items-center justify-center">
                    <span className="text-obsidian font-haglos font-bold text-xl">V</span>
                  </div>
                </div>
                <div className="absolute -inset-1 bg-gradient-to-r from-sapphire to-emerald rounded-2xl blur opacity-30"></div>
              </div>
              <div>
                <span className="text-2xl font-haglos font-bold bg-gradient-to-r from-sapphire-light to-emerald-light bg-clip-text text-transparent">
                  VOYAGERA
                </span>
                <div className="text-sm text-muted-foreground tracking-wider">
                  AI-Powered Global Travel Platform
                </div>
              </div>
            </div>
            <p className="text-muted-foreground leading-relaxed max-w-md">
              Revolutionizing travel experiences through artificial intelligence and expert curation.
              Discover extraordinary destinations with personalized recommendations and seamless booking.
            </p>
            <div className="flex space-x-3">
              <Button variant="ghost" size="icon" className="hover:bg-sapphire/10 hover:text-sapphire transition-all duration-300 rounded-xl cursor-pointer">
                <Facebook className="h-5 w-5"/>
              </Button>
              <Button variant="ghost" size="icon" className="hover:bg-sapphire/10 hover:text-sapphire transition-all duration-300 rounded-xl cursor-pointer">
                <Instagram className="h-5 w-5"/>
              </Button>
              <Button variant="ghost" size="icon" className="hover:bg-emerald/10 hover:text-emerald transition-all duration-300 rounded-xl cursor-pointer">
                <Twitter className="h-5 w-5"/>
              </Button>
              <Button variant="ghost" size="icon" className="hover:bg-sapphire/10 hover:text-sapphire transition-all duration-300 rounded-xl cursor-pointer">
                <Youtube className="h-5 w-5"/>
              </Button>
            </div>
          </div>
        </div>

        {/* Contact Information */}
        <div className="py-12 border-t border-sapphire/20">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 glass rounded-xl flex items-center justify-center border border-sapphire/30">
                <Mail className="h-6 w-6 text-sapphire"/>
              </div>
              <div>
                <div className="font-medium text-foreground">Email Us</div>
                <div className="text-muted-foreground cursor-pointer hover:text-sapphire transition-colors">hello@voyagera.ai</div>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 glass rounded-xl flex items-center justify-center border border-emerald/30">
                <Phone className="h-6 w-6 text-emerald"/>
              </div>
              <div>
                <div className="font-medium text-foreground">Call Us</div>
                <div className="text-muted-foreground cursor-pointer hover:text-emerald transition-colors">+1 (555) 987-6543</div>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 glass rounded-xl flex items-center justify-center border border-sapphire/30">
                <MapPin className="h-6 w-6 text-sapphire"/>
              </div>
              <div>
                <div className="font-medium text-foreground">Visit Us</div>
                <div className="text-muted-foreground">San Francisco, CA</div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="py-8 border-t border-sapphire/20">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="text-sm text-muted-foreground">
              © 2024 Voyagera. Made with{' '}
              <Heart className="inline h-4 w-4 text-red-500 fill-red-500 mx-1"/>
              for adventurous souls worldwide.
            </div>
            <div className="flex items-center gap-6 text-sm">
              <div className="text-muted-foreground cursor-pointer hover:text-sapphire transition-colors">
                Accessibility
              </div>
              <div className="text-muted-foreground cursor-pointer hover:text-emerald transition-colors">
                Cookie Settings
              </div>
              <div className="flex items-center gap-2 text-muted-foreground">
                <Globe className="h-4 w-4"/>
                English (US)
              </div>
            </div>
          </div>
        </div>
      </div>
    </footer>);
}
