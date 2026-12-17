import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, User, LogOut, History, Sparkles, MapPin } from 'lucide-react';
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
export function Navbar() {
    const [isOpen, setIsOpen] = useState(false);
    const [isScrolled, setIsScrolled] = useState(false);
    const [isLoggedIn, setIsLoggedIn] = useState(false); // This would come from auth context
    const location = useLocation();
    useEffect(() => {
        const handleScroll = () => {
            setIsScrolled(window.scrollY > 10);
        };
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);
    const AIRecommendations = () => (<DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="flex items-center gap-2 text-foreground hover:text-primary transition-colors">
          <Sparkles className="h-4 w-4"/>
          AI Recommendations
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="center" className="w-[calc(100vw-2rem)] sm:w-64">
        <DropdownMenuItem className="flex items-center gap-2">
          <MapPin className="h-4 w-4"/>
          <div>
            <div className="font-medium">Bali, Indonesia</div>
            <div className="text-sm text-muted-foreground">Based on your beach preferences</div>
          </div>
        </DropdownMenuItem>
        <DropdownMenuItem className="flex items-center gap-2">
          <MapPin className="h-4 w-4"/>
          <div>
            <div className="font-medium">Swiss Alps</div>
            <div className="text-sm text-muted-foreground">Perfect for mountain hiking</div>
          </div>
        </DropdownMenuItem>
        <DropdownMenuItem className="flex items-center gap-2">
          <MapPin className="h-4 w-4"/>
          <div>
            <div className="font-medium">Kyoto, Japan</div>
            <div className="text-sm text-muted-foreground">Cultural experiences await</div>
          </div>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>);
    const UserMenu = () => (<DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="rounded-full">
          <User className="h-5 w-5"/>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48">
        <DropdownMenuItem className="flex items-center gap-2">
          <User className="h-4 w-4"/>
          Profile
        </DropdownMenuItem>
        <DropdownMenuItem className="flex items-center gap-2">
          <History className="h-4 w-4"/>
          Booking History
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem className="flex items-center gap-2 text-destructive focus:text-destructive">
          <LogOut className="h-4 w-4"/>
          Logout
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>);
    return (<nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${isScrolled
            ? 'glass border-b backdrop-blur-md'
            : 'bg-transparent'}`}>
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-gradient-to-br from-ocean to-forest rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-lg">T</span>
            </div>
            <span className="text-xl font-bold bg-gradient-to-r from-ocean to-forest bg-clip-text text-transparent">
              TravelPlatform
            </span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-8">
            {navigation.map((item) => (<Link key={item.name} to={item.href} className={`text-sm font-medium transition-colors hover:text-primary ${location.pathname === item.href
                ? 'text-primary'
                : 'text-foreground'}`}>
                {item.name}
              </Link>))}
            <AIRecommendations />
          </div>

          {/* Desktop Actions */}
          <div className="hidden md:flex items-center space-x-3">
            <ThemeToggle />
            {isLoggedIn ? (<UserMenu />) : (<Button variant="outline" size="sm">
                Login
              </Button>)}
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden flex items-center space-x-2">
            <ThemeToggle />
            <Button variant="ghost" size="icon" onClick={() => setIsOpen(!isOpen)} className="text-foreground">
              {isOpen ? <X className="h-6 w-6"/> : <Menu className="h-6 w-6"/>}
            </Button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {isOpen && (<div className="md:hidden">
            <div className="px-2 pt-2 pb-3 space-y-1 bg-background/95 backdrop-blur-md rounded-lg mt-2 border">
              {navigation.map((item) => (<Link key={item.name} to={item.href} className={`block px-3 py-2 text-sm font-medium rounded-md transition-colors ${location.pathname === item.href
                    ? 'text-primary bg-primary/10'
                    : 'text-foreground hover:text-primary hover:bg-primary/5'}`} onClick={() => setIsOpen(false)}>
                  {item.name}
                </Link>))}
              <div className="px-3 py-2">
                <div className="text-sm font-medium text-foreground mb-2 flex items-center gap-2">
                  <Sparkles className="h-4 w-4"/>
                  AI Recommendations
                </div>
                <div className="pl-4 space-y-2">
                  <div className="text-sm text-muted-foreground">Bali, Indonesia</div>
                  <div className="text-sm text-muted-foreground">Swiss Alps</div>
                  <div className="text-sm text-muted-foreground">Kyoto, Japan</div>
                </div>
              </div>
              <div className="px-3 pt-2 border-t">
                {isLoggedIn ? (<div className="space-y-1">
                    <Button variant="ghost" className="w-full justify-start">
                      <User className="h-4 w-4 mr-2"/>
                      Profile
                    </Button>
                    <Button variant="ghost" className="w-full justify-start">
                      <History className="h-4 w-4 mr-2"/>
                      Booking History
                    </Button>
                    <Button variant="ghost" className="w-full justify-start text-destructive">
                      <LogOut className="h-4 w-4 mr-2"/>
                      Logout
                    </Button>
                  </div>) : (<Button variant="outline" className="w-full">
                    Login
                  </Button>)}
              </div>
            </div>
          </div>)}
      </div>
    </nav>);
}
