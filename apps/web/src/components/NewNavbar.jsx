import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ThemeToggle } from './ThemeToggle';
const navigation = [
    { name: 'Destination', href: '/destinations' },
    { name: 'Accommodation', href: '/accommodation' },
    { name: 'About Bali', href: '/about' },
    { name: 'Contact', href: '/contact' },
];
export function NewNavbar() {
    const [isOpen, setIsOpen] = useState(false);
    const [isScrolled, setIsScrolled] = useState(false);
    const location = useLocation();
    useEffect(() => {
        const handleScroll = () => {
            setIsScrolled(window.scrollY > 50);
        };
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);
    return (<nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${isScrolled
            ? 'bg-white/90 backdrop-blur-lg border-b border-white/20 shadow-lg'
            : 'bg-white/10 backdrop-blur-md'}`}>
      <div className="container mx-auto px-6 lg:px-12">
        <div className="flex items-center justify-between h-20">
          {/* Logo */}
          <Link to="/" className="flex items-center">
            <span className={`text-2xl font-bold tracking-wide transition-colors ${isScrolled ? 'text-gray-900' : 'text-white'}`}>
              BALILAND
            </span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-12">
            {navigation.map((item) => (<Link key={item.name} to={item.href} className={`text-sm font-medium transition-all duration-300 hover:opacity-70 ${location.pathname === item.href
                ? isScrolled ? 'text-gray-900 border-b-2 border-gray-900' : 'text-white border-b-2 border-white'
                : isScrolled ? 'text-gray-700' : 'text-white/90'}`}>
                {item.name}
              </Link>))}
          </div>

          {/* CTA Button */}
          <div className="hidden md:flex items-center space-x-4">
            <ThemeToggle />
            <Button variant="outline" className={`rounded-full px-6 border-2 transition-all duration-300 ${isScrolled
            ? 'border-gray-900 text-gray-900 hover:bg-gray-900 hover:text-white'
            : 'border-white text-white hover:bg-white hover:text-gray-900'}`}>
              Discover your journey
            </Button>
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden flex items-center space-x-3">
            <ThemeToggle />
            <Button variant="ghost" size="icon" onClick={() => setIsOpen(!isOpen)} className={`transition-colors ${isScrolled ? 'text-gray-900' : 'text-white'}`}>
              {isOpen ? <X className="h-6 w-6"/> : <Menu className="h-6 w-6"/>}
            </Button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {isOpen && (<div className="md:hidden">
            <div className="px-2 pt-2 pb-3 space-y-1 bg-white/95 backdrop-blur-lg rounded-lg mt-2 border border-white/20 shadow-xl">
              {navigation.map((item) => (<Link key={item.name} to={item.href} className={`block px-4 py-3 text-base font-medium rounded-md transition-colors ${location.pathname === item.href
                    ? 'text-gray-900 bg-gray-100'
                    : 'text-gray-700 hover:text-gray-900 hover:bg-gray-50'}`} onClick={() => setIsOpen(false)}>
                  {item.name}
                </Link>))}
              <div className="px-4 pt-3 border-t border-gray-200">
                <Button variant="outline" className="w-full rounded-full border-2 border-gray-900 text-gray-900 hover:bg-gray-900 hover:text-white">
                  Discover your journey
                </Button>
              </div>
            </div>
          </div>)}
      </div>
    </nav>);
}
