import { useLocation, Link } from "react-router-dom";
import { useEffect } from "react";
import { Home, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
const NotFound = () => {
    const location = useLocation();
    useEffect(() => {
        console.error("404 Error: User attempted to access non-existent route:", location.pathname);
    }, [location.pathname]);
    return (<div className="min-h-screen pt-24 flex items-center justify-center bg-gradient-to-br from-background via-muted/30 to-background">
      <div className="text-center max-w-2xl mx-auto px-4">
        <div className="mb-8">
          <div className="w-32 h-32 mx-auto mb-6 bg-gradient-to-br from-primary to-accent rounded-full flex items-center justify-center">
            <MapPin className="h-16 w-16 text-white"/>
          </div>
          <h1 className="text-4xl sm:text-6xl md:text-8xl font-bold mb-4 bg-gradient-to-r from-ocean to-forest bg-clip-text text-transparent">
            404
          </h1>
          <h2 className="text-2xl md:text-3xl font-semibold mb-4 text-foreground">
            Destination Not Found
          </h2>
          <p className="text-xl text-muted-foreground mb-8">
            Looks like you've wandered off the beaten path! The page you're looking for doesn't exist in our travel universe.
          </p>
        </div>

        <div className="space-y-4">
          <Link to="/">
            <Button size="lg" className="bg-gradient-to-r from-primary to-accent hover:from-primary/90 hover:to-accent/90 text-white px-8 py-4 text-lg rounded-full shadow-2xl">
              <Home className="h-5 w-5 mr-2"/>
              Return to Home
            </Button>
          </Link>
          
          <div className="text-sm text-muted-foreground">
            Or explore our popular destinations while you're here
          </div>
          
          <div className="flex flex-wrap justify-center gap-2 mt-4">
            <Link to="/destinations">
              <Button variant="outline" size="sm">Destinations</Button>
            </Link>
            <Link to="/accommodation">
              <Button variant="outline" size="sm">Hotels</Button>
            </Link>
            <Link to="/flights">
              <Button variant="outline" size="sm">Flights</Button>
            </Link>
            <Link to="/guides">
              <Button variant="outline" size="sm">Guides</Button>
            </Link>
          </div>
        </div>
      </div>
    </div>);
};
export default NotFound;
