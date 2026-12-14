import { Construction, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
export function PlaceholderPage({ title, description, features = [] }) {
    return (<div className="min-h-screen pt-24 pb-16">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto text-center">
          <div className="mb-8">
            <div className="w-24 h-24 mx-auto mb-6 bg-gradient-to-br from-primary to-accent rounded-full flex items-center justify-center">
              <Construction className="h-12 w-12 text-white"/>
            </div>
            <h1 className="text-4xl md:text-5xl font-bold mb-4 bg-gradient-to-r from-ocean to-forest bg-clip-text text-transparent">
              {title}
            </h1>
            <p className="text-xl text-muted-foreground mb-8">
              {description}
            </p>
          </div>

          <Card className="glass border-0 mb-8">
            <CardHeader>
              <CardTitle className="text-2xl">Coming Soon</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-muted-foreground">
                This page is currently under development. We're working hard to bring you amazing travel experiences.
              </p>
              
              {features.length > 0 && (<div className="text-left">
                  <h3 className="font-semibold mb-3">Planned Features:</h3>
                  <ul className="space-y-2">
                    {features.map((feature, index) => (<li key={index} className="flex items-center gap-2 text-muted-foreground">
                        <div className="w-1.5 h-1.5 bg-primary rounded-full"/>
                        {feature}
                      </li>))}
                  </ul>
                </div>)}

              <div className="pt-4">
                <p className="text-sm text-muted-foreground mb-4">
                  Want to see this page come to life? Continue the conversation to help implement these features!
                </p>
                <Link to="/">
                  <Button variant="outline" className="gap-2">
                    <ArrowLeft className="h-4 w-4"/>
                    Back to Home
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>);
}
