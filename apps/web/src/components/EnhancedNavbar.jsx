import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, User, LogOut, History, Sparkles, Globe } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ThemeToggle } from './ThemeToggle';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger, } from '@/components/ui/dropdown-menu';
const navigation = [
    { name: 'Destinations', href: '/destinations' },
    { name: 'About', href: '/about' },
    { name: 'Accommodation', href: '/accommodation' },
    { name: 'Flight Tickets', href: '/flights' },
    { name: 'Guide Booking', href: '/guides' },
];
export function EnhancedNavbar() {
    const [isOpen, setIsOpen] = useState(false);
    const [isScrolled, setIsScrolled] = useState(false);
    const [isLoggedIn, setIsLoggedIn] = useState(false);
    const location = useLocation();
    useEffect(() => {
        const handleScroll = () => {
            setIsScrolled(window.scrollY > 20);
        };
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);
    const AIRecommendations = () => (<DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="group flex items-center gap-2 text-foreground hover:text-blue transition-all duration-300 hover:bg-blue/10 rounded-full px-4 py-2">
          <Sparkles className="h-4 w-4 group-hover:rotate-12 transition-transform duration-300"/>
          <span className="font-medium">AI Recommendations</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="center" className="w-[calc(100vw-2rem)] sm:w-80 glass border-0 shadow-2xl">
        <div className="p-4">
          <h3 className="font-heading text-lg mb-3 text-blue">Personalized for You</h3>
          <div className="space-y-3">
            <DropdownMenuItem className="flex items-start gap-3 p-3 rounded-lg hover:bg-blue/10 transition-colors">
              <Globe className="h-5 w-5 text-blue mt-0.5"/>
              <div>
                <div className="font-medium">Santorini, Greece</div>
                <div className="text-sm text-muted-foreground">Perfect for sunset photography</div>
                <div className="text-xs text-blue mt-1">Based on your interests</div>
              </div>
            </DropdownMenuItem>
            <DropdownMenuItem className="flex items-start gap-3 p-3 rounded-lg hover:bg-blue/10 transition-colors">
              <Globe className="h-5 w-5 text-sky mt-0.5"/>
              <div>
                <div className="font-medium">Kyoto, Japan</div>
                <div className="text-sm text-muted-foreground">Cultural heritage experience</div>
                <div className="text-xs text-sky mt-1">Trending destination</div>
              </div>
            </DropdownMenuItem>
            <DropdownMenuItem className="flex items-start gap-3 p-3 rounded-lg hover:bg-blue/10 transition-colors">
              <Globe className="h-5 w-5 text-blue mt-0.5"/>
              <div>
                <div className="font-medium">Patagonia, Chile</div>
                <div className="text-sm text-muted-foreground">Adventure hiking trails</div>
                <div className="text-xs text-blue mt-1">Matches your profile</div>
              </div>
            </DropdownMenuItem>
          </div>
        </div>
      </DropdownMenuContent>
    </DropdownMenu>);
    const UserMenu = () => (<DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="rounded-full hover:bg-blue/10 hover:text-blue transition-all duration-300">
          <User className="h-5 w-5"/>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48 glass border-0 shadow-xl">
        <DropdownMenuItem className="flex items-center gap-2 hover:bg-blue/10 transition-colors">
          <User className="h-4 w-4"/>
          Profile Settings
        </DropdownMenuItem>
        <DropdownMenuItem className="flex items-center gap-2 hover:bg-blue/10 transition-colors">
          <History className="h-4 w-4"/>
          Booking History
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem className="flex items-center gap-2 text-destructive focus:text-destructive hover:bg-red-50">
          <LogOut className="h-4 w-4"/>
          Logout
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>);
    return (<nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ease-out ${isScrolled
            ? 'glass border-b border-border/50 backdrop-blur-xl shadow-lg'
            : 'bg-transparent'}`}>
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-3 group">
            <div className="w-10 h-10 bg-gradient-to-br from-navy to-sky rounded-xl flex items-center justify-center group-hover:scale-105 transition-transform duration-300 shadow-lg">
              <Globe className="h-6 w-6 text-white"/>
            </div>
            <div>
              <span className="text-2xl font-heading font-semibold bg-gradient-to-r from-navy to-blue bg-clip-text text-transparent">
                TravelSphere
              </span>
              <div className="text-xs text-muted-foreground font-body">Global Discovery Platform</div>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden lg:flex items-center space-x-1">
            {navigation.map((item) => (<Link key={item.name} to={item.href} className={`relative px-4 py-2 text-sm font-medium rounded-full transition-all duration-300 hover:bg-blue/10 hover:text-blue ${location.pathname === item.href
                ? 'text-blue bg-blue/10'
                : 'text-foreground'}`}>
                {item.name}
                {location.pathname === item.href && (<div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 w-1 h-1 bg-teal rounded-full"></div>)}
              </Link>))}
            <AIRecommendations />
          </div>

          {/* Desktop Actions */}
          <div className="hidden lg:flex items-center space-x-3">
            <ThemeToggle />
            {isLoggedIn ? (<UserMenu />) : (<Button variant="outline" size="sm" className="rounded-full border-blue text-blue hover:bg-blue hover:text-white transition-all duration-300 shadow-sm">
                Login
              </Button>)}
          </div>

          {/* Mobile menu button */}
          <div className="lg:hidden flex items-center space-x-2">
            <ThemeToggle />
            <Button variant="ghost" size="icon" onClick={() => setIsOpen(!isOpen)} className="text-foreground hover:bg-teal/10 hover:text-teal transition-all duration-300 rounded-full">
              {isOpen ? <X className="h-6 w-6"/> : <Menu className="h-6 w-6"/>}
            </Button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {isOpen && (<div className="lg:hidden">
            <div className="px-4 pt-4 pb-6 space-y-3 glass rounded-2xl mt-4 border border-border/50 shadow-2xl">
              {navigation.map((item) => (<Link key={item.name} to={item.href} className={`block px-4 py-3 text-base font-medium rounded-xl transition-all duration-300 ${location.pathname === item.href
                    ? 'text-teal bg-teal/10'
                    : 'text-foreground hover:text-teal hover:bg-teal/5'}`} onClick={() => setIsOpen(false)}>
                  {item.name}
                </Link>))}
              
              {/* Mobile AI Recommendations */}
              <div className="pt-3 border-t border-border/50">
                <div className="px-4 py-2 text-sm font-medium text-teal flex items-center gap-2">
                  <Sparkles className="h-4 w-4"/>
                  AI Recommendations
                </div>
                <div className="pl-8 space-y-2">
                  <div className="text-sm text-muted-foreground">Santorini, Greece</div>
                  <div className="text-sm text-muted-foreground">Kyoto, Japan</div>
                  <div className="text-sm text-muted-foreground">Patagonia, Chile</div>
                </div>
              </div>
              
              {/* Mobile User Actions */}
              <div className="pt-3 border-t border-border/50">
                {isLoggedIn ? (<div className="space-y-2">
                    <Button variant="ghost" className="w-full justify-start hover:bg-teal/10 hover:text-teal">
                      <User className="h-4 w-4 mr-2"/>
                      Profile Settings
                    </Button>
                    <Button variant="ghost" className="w-full justify-start hover:bg-teal/10 hover:text-teal">
                      <History className="h-4 w-4 mr-2"/>
                      Booking History
                    </Button>
                    <Button variant="ghost" className="w-full justify-start text-destructive hover:bg-red-50">
                      <LogOut className="h-4 w-4 mr-2"/>
                      Logout
                    </Button>
                  </div>) : (<Button variant="outline" className="w-full rounded-full border-teal text-teal hover:bg-teal hover:text-white transition-all duration-300">
                    Login
                  </Button>)}
              </div>
            </div>
          </div>)}
      </div>
    </nav>);
}
