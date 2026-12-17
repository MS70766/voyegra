import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/use-auth';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Lock, User, ArrowRight } from 'lucide-react';
export function ProtectedRoute({ children, message }) {
    const { isAuthenticated, isLoading } = useAuth();
    const navigate = useNavigate();
    if (isLoading) {
        return (<div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin w-8 h-8 border-2 border-sapphire border-t-transparent rounded-full mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>);
    }
    if (!isAuthenticated) {
        return (<div className="min-h-screen bg-background flex items-center justify-center py-12">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-2xl">
          <Card className="border-2 border-sapphire/20">
            <CardContent className="p-12 text-center">
              <div className="w-20 h-20 rounded-full bg-gradient-to-r from-sapphire to-emerald flex items-center justify-center mx-auto mb-8">
                <Lock className="h-10 w-10 text-white"/>
              </div>
              
              <h2 className="font-haglos text-3xl font-bold mb-4 bg-gradient-to-r from-sapphire to-emerald bg-clip-text text-transparent">
                Authentication Required
              </h2>
              
              <p className="text-lg text-muted-foreground mb-8 leading-relaxed">
                {message || 'Please sign in to access this feature and unlock the full Voyagera experience with personalized recommendations and booking capabilities.'}
              </p>
              
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Button onClick={() => navigate('/signin')} className="bg-gradient-to-r from-sapphire to-emerald hover:opacity-90 px-8">
                  <User className="h-4 w-4 mr-2"/>
                  Sign In
                  <ArrowRight className="h-4 w-4 ml-2"/>
                </Button>
                
                <Button variant="outline" onClick={() => navigate('/signup')} className="border-sapphire text-sapphire hover:bg-sapphire hover:text-white px-8">
                  Create Account
                </Button>
              </div>
              
              <div className="mt-8 p-4 rounded-lg bg-muted/50 border border-border">
                <h4 className="font-semibold text-sm mb-2">Why sign in?</h4>
                <ul className="text-xs text-muted-foreground space-y-1 text-left max-w-md mx-auto">
                  <li>• Get personalized AI travel recommendations</li>
                  <li>• Book flights, hotels, and local guides</li>
                  <li>• Save and organize your favorite destinations</li>
                  <li>• Access exclusive deals and offers</li>
                </ul>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>);
    }
    return <>{children}</>;
}
