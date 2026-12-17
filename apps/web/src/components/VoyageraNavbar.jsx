import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Home, Building, UserCheck, MapPin, Sparkles, Plane, User, LogOut, History, Menu, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { useAuth } from '@/hooks/use-auth';

const navigationItems = [
    { name: 'Home', icon: Home, href: '/' },
    { name: 'Accommodation', icon: Building, href: '/accommodation' },
    { name: 'Book Guide', icon: UserCheck, href: '/book-guide' },
    { name: 'Location', icon: MapPin, href: '/location' },
    { name: 'AI Recommendations', icon: Sparkles, href: '/ai-recommendations' },
    { name: 'Flight Tickets', icon: Plane, href: '/flights' },
];

export function VoyageraNavbar() {
    const [isOpen, setIsOpen] = useState(false);
    const [isScrolled, setIsScrolled] = useState(false);
    const location = useLocation();
    const navigate = useNavigate();
    const { isAuthenticated, signOut } = useAuth();

    useEffect(() => {
        const handleScroll = () => {
            setIsScrolled(window.scrollY > 20);
        };
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    useEffect(() => {
        setIsOpen(false);
    }, [location.pathname]);

    const UserMenu = () => (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="rounded-full hover:bg-sapphire/20 hover:text-sapphire transition-all duration-300 cursor-pointer shrink-0">
                    <User className="h-5 w-5" />
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48 glass border-0 shadow-2xl">
                <DropdownMenuItem className="flex items-center gap-2 hover:bg-sapphire/10 transition-colors cursor-pointer" onClick={() => navigate('/profile')}>
                    <User className="h-4 w-4" />
                    Profile Settings
                </DropdownMenuItem>
                <DropdownMenuItem className="flex items-center gap-2 hover:bg-sapphire/10 transition-colors cursor-pointer" onClick={() => navigate('/booking-history')}>
                    <History className="h-4 w-4" />
                    Booking History
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem className="flex items-center gap-2 text-destructive focus:text-destructive hover:bg-red-50 cursor-pointer" onClick={() => {
                    signOut();
                    navigate('/');
                }}>
                    <LogOut className="h-4 w-4" />
                    Logout
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    );

    return (
        <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${isScrolled
            ? 'glass backdrop-blur-xl border-b border-sapphire/30 shadow-lg'
            : 'bg-background/80 backdrop-blur-md border-b border-border/40'}`}>
            <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between h-16 sm:h-20 gap-2 sm:gap-3">
                    {/* Voyagera Logo */}
                    <Link to="/" className="flex items-center gap-2 sm:gap-2.5 group cursor-pointer shrink-0 min-w-0">
                        <div className="w-9 h-9 sm:w-10 sm:h-10 bg-gradient-to-br from-sapphire to-emerald rounded-xl flex items-center justify-center group-hover:scale-105 transition-all duration-500 shadow-lg shadow-sapphire/25 shrink-0">
                            <div className="w-6 h-6 sm:w-7 sm:h-7 rounded-lg bg-gradient-to-tr from-emerald-light to-sapphire-light flex items-center justify-center">
                                <span className="text-obsidian font-haglos font-bold text-sm sm:text-base">V</span>
                            </div>
                        </div>
                        <div className="leading-tight min-w-0">
                            <span className="text-lg sm:text-xl xl:text-2xl font-haglos font-bold bg-gradient-to-r from-sapphire-light to-emerald-light bg-clip-text text-transparent block truncate">
                                VOYAGERA
                            </span>
                            <span className="hidden sm:block text-[10px] text-muted-foreground font-body tracking-wider">
                                AI-POWERED TRAVEL
                            </span>
                        </div>
                    </Link>

                    {/* Desktop Navigation (xl: 1280px+ so tablets never crowd links) */}
                    <div className="hidden xl:flex items-center justify-center gap-1 min-w-0">
                        {navigationItems.map((item) => {
                            const Icon = item.icon;
                            const isActive = location.pathname === item.href;
                            return (
                                <Link
                                    key={item.name}
                                    to={item.href}
                                    className={`group flex items-center gap-1.5 px-3 py-2 rounded-xl transition-all duration-300 cursor-pointer whitespace-nowrap ${isActive
                                        ? 'bg-sapphire/20 text-sapphire border border-sapphire/30'
                                        : 'text-foreground hover:bg-sapphire/10 hover:text-sapphire'}`}
                                >
                                    <Icon className={`h-4 w-4 shrink-0 transition-transform duration-300 ${isActive ? 'scale-110' : 'group-hover:scale-110'}`} />
                                    <span className="text-sm font-medium">{item.name}</span>
                                </Link>
                            );
                        })}
                    </div>

                    {/* Desktop Actions */}
                    <div className="hidden xl:flex items-center gap-2 shrink-0">
                        {isAuthenticated ? (
                            <UserMenu />
                        ) : (
                            <>
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    className="text-foreground hover:text-sapphire hover:bg-sapphire/10 px-3 h-9 text-sm font-medium whitespace-nowrap cursor-pointer"
                                    onClick={() => navigate('/signin')}
                                >
                                    Sign In
                                </Button>
                                <Button
                                    size="sm"
                                    className="bg-gradient-to-r from-sapphire to-emerald hover:from-sapphire-dark hover:to-emerald-dark text-white rounded-xl px-4 h-9 text-sm font-medium shadow-md whitespace-nowrap cursor-pointer"
                                    onClick={() => navigate('/signup')}
                                >
                                    Sign Up
                                </Button>
                            </>
                        )}
                    </div>

                    {/* Mobile & Tablet menu button */}
                    <div className="xl:hidden flex items-center gap-2 shrink-0">
                        {isAuthenticated && <UserMenu />}
                        <Button
                            variant="ghost"
                            size="icon"
                            aria-label="Toggle navigation menu"
                            aria-expanded={isOpen}
                            onClick={() => setIsOpen(!isOpen)}
                            className="text-foreground hover:bg-sapphire/10 hover:text-sapphire transition-all duration-300 rounded-xl cursor-pointer"
                        >
                            {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
                        </Button>
                    </div>
                </div>

                {/* Mobile & Tablet Navigation Drawer (scrollable in landscape phones) */}
                {isOpen && (
                    <div className="xl:hidden pb-4">
                        <div className="px-3 sm:px-4 pt-3 pb-4 space-y-1.5 glass rounded-2xl mt-2 border border-sapphire/30 shadow-2xl max-h-[calc(100dvh-5rem)] overflow-y-auto">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                                {navigationItems.map((item) => {
                                    const Icon = item.icon;
                                    const isActive = location.pathname === item.href;
                                    return (
                                        <Link
                                            key={item.name}
                                            to={item.href}
                                            className={`flex items-center gap-3 px-3 sm:px-4 py-2.5 sm:py-3 text-sm sm:text-base font-medium rounded-xl transition-all duration-300 cursor-pointer ${isActive
                                                ? 'text-sapphire bg-sapphire/10 border border-sapphire/30'
                                                : 'text-foreground hover:text-sapphire hover:bg-sapphire/5'}`}
                                            onClick={() => setIsOpen(false)}
                                        >
                                            <Icon className="h-5 w-5 shrink-0" />
                                            <span className="truncate">{item.name}</span>
                                        </Link>
                                    );
                                })}
                            </div>

                            {!isAuthenticated && (
                                <div className="pt-3 mt-2 border-t border-sapphire/30 grid grid-cols-2 gap-2">
                                    <Button variant="outline" className="w-full cursor-pointer" onClick={() => {
                                        setIsOpen(false);
                                        navigate('/signin');
                                    }}>
                                        Sign In
                                    </Button>
                                    <Button className="w-full bg-gradient-to-r from-sapphire to-emerald text-white cursor-pointer" onClick={() => {
                                        setIsOpen(false);
                                        navigate('/signup');
                                    }}>
                                        Sign Up
                                    </Button>
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </nav>
    );
}