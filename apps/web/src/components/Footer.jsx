import { Link } from 'react-router-dom';
import { Facebook, Twitter, Instagram, Youtube, Mail, Phone, MapPin } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
export function Footer() {
    return (<footer className="bg-gradient-to-br from-mountain to-background border-t">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        {/* Newsletter Section */}
        <div className="py-12 border-b border-border/50">
          <div className="max-w-2xl mx-auto text-center">
            <h3 className="text-2xl font-bold mb-4 bg-gradient-to-r from-ocean to-forest bg-clip-text text-transparent">
              Subscribe to Our Travel Newsletter
            </h3>
            <p className="text-muted-foreground mb-6">
              Get exclusive travel deals, destination guides, and insider tips delivered to your inbox
            </p>
            <div className="flex gap-2 max-w-md mx-auto">
              <Input placeholder="Enter your email address" className="flex-1"/>
              <Button className="bg-gradient-to-r from-primary to-accent hover:from-primary/90 hover:to-accent/90">
                Subscribe
              </Button>
            </div>
          </div>
        </div>

        {/* Main Footer Content */}
        <div className="py-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Company Info */}
          <div className="space-y-4">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-gradient-to-br from-ocean to-forest rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-lg">T</span>
              </div>
              <span className="text-xl font-bold bg-gradient-to-r from-ocean to-forest bg-clip-text text-transparent">
                TravelPlatform
              </span>
            </div>
            <p className="text-muted-foreground">
              Your trusted companion for discovering extraordinary destinations and creating unforgettable travel experiences worldwide.
            </p>
            <div className="flex space-x-3">
              <Button variant="ghost" size="icon" className="hover:bg-primary/10 hover:text-primary">
                <Facebook className="h-5 w-5"/>
              </Button>
              <Button variant="ghost" size="icon" className="hover:bg-primary/10 hover:text-primary">
                <Twitter className="h-5 w-5"/>
              </Button>
              <Button variant="ghost" size="icon" className="hover:bg-primary/10 hover:text-primary">
                <Instagram className="h-5 w-5"/>
              </Button>
              <Button variant="ghost" size="icon" className="hover:bg-primary/10 hover:text-primary">
                <Youtube className="h-5 w-5"/>
              </Button>
            </div>
          </div>

          {/* Quick Links */}
          <div className="space-y-4">
            <h4 className="text-lg font-semibold text-foreground">Quick Links</h4>
            <div className="space-y-2">
              <Link to="/destinations" className="block text-muted-foreground hover:text-primary transition-colors">
                Destinations
              </Link>
              <Link to="/accommodation" className="block text-muted-foreground hover:text-primary transition-colors">
                Accommodation
              </Link>
              <Link to="/flights" className="block text-muted-foreground hover:text-primary transition-colors">
                Flight Tickets
              </Link>
              <Link to="/guides" className="block text-muted-foreground hover:text-primary transition-colors">
                Guide Booking
              </Link>
              <Link to="/about" className="block text-muted-foreground hover:text-primary transition-colors">
                About Us
              </Link>
            </div>
          </div>

          {/* Services */}
          <div className="space-y-4">
            <h4 className="text-lg font-semibold text-foreground">Services</h4>
            <div className="space-y-2">
              <div className="text-muted-foreground">Travel Planning</div>
              <div className="text-muted-foreground">AI Recommendations</div>
              <div className="text-muted-foreground">Group Travel</div>
              <div className="text-muted-foreground">Premium Services</div>
              <div className="text-muted-foreground">24/7 Support</div>
            </div>
          </div>

          {/* Contact Info */}
          <div className="space-y-4">
            <h4 className="text-lg font-semibold text-foreground">Contact Us</h4>
            <div className="space-y-3">
              <div className="flex items-center gap-3 text-muted-foreground">
                <Mail className="h-4 w-4 text-primary"/>
                support@travelplatform.com
              </div>
              <div className="flex items-center gap-3 text-muted-foreground">
                <Phone className="h-4 w-4 text-primary"/>
                +1 (555) 123-4567
              </div>
              <div className="flex items-center gap-3 text-muted-foreground">
                <MapPin className="h-4 w-4 text-primary"/>
                123 Travel Street, Journey City, TC 12345
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="py-6 border-t border-border/50">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="text-sm text-muted-foreground">
              © 2024 TravelPlatform. All rights reserved.
            </div>
            <div className="flex gap-6 text-sm">
              <Link to="/privacy" className="text-muted-foreground hover:text-primary transition-colors">
                Privacy Policy
              </Link>
              <Link to="/terms" className="text-muted-foreground hover:text-primary transition-colors">
                Terms of Service
              </Link>
              <Link to="/cookies" className="text-muted-foreground hover:text-primary transition-colors">
                Cookie Policy
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>);
}
