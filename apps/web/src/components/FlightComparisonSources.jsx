import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { X, Plus, GitCompare } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
const defaultSources = [
    { id: '1', name: 'Skyscanner', url: 'https://www.skyscanner.com', isDefault: true },
    { id: '2', name: 'Google Flights', url: 'https://www.google.com/flights', isDefault: true },
    { id: '3', name: 'Kayak', url: 'https://www.kayak.com', isDefault: true },
    { id: '4', name: 'Expedia', url: 'https://www.expedia.com', isDefault: true },
    { id: '5', name: 'Booking.com Flights', url: 'https://flights.booking.com', isDefault: true }
];
export function FlightComparisonSources({ onSourcesChange }) {
    const [sources, setSources] = useState(defaultSources);
    const [newSource, setNewSource] = useState({ name: '', url: '' });
    const [errors, setErrors] = useState({});
    const addSource = () => {
        const newErrors = {};
        if (!newSource.name.trim()) {
            newErrors.name = 'Website name is required';
        }
        if (!newSource.url.trim()) {
            newErrors.url = 'Website URL is required';
        }
        else if (!newSource.url.startsWith('http://') && !newSource.url.startsWith('https://')) {
            newErrors.url = 'URL must start with http:// or https://';
        }
        if (Object.keys(newErrors).length > 0) {
            setErrors(newErrors);
            return;
        }
        const source = {
            id: Date.now().toString(),
            name: newSource.name,
            url: newSource.url,
            isDefault: false
        };
        const updatedSources = [...sources, source];
        setSources(updatedSources);
        setNewSource({ name: '', url: '' });
        setErrors({});
        onSourcesChange?.(updatedSources);
    };
    const removeSource = (id) => {
        const source = sources.find(s => s.id === id);
        if (source?.isDefault)
            return;
        const updatedSources = sources.filter(s => s.id !== id);
        setSources(updatedSources);
        onSourcesChange?.(updatedSources);
    };
    return (<Card className="border-sapphire/20">
      <CardHeader className="bg-gradient-to-br from-sapphire/5 to-sapphire/2">
        <div className="flex items-center gap-2">
          <GitCompare className="h-5 w-5 text-sapphire"/>
          <CardTitle>Flight Comparison Sources</CardTitle>
        </div>
      </CardHeader>
      <CardContent className="pt-6 space-y-6">
        <Alert className="bg-blue-50 dark:bg-blue-950/20 border-blue-200 dark:border-blue-800">
          <AlertDescription className="text-blue-700 dark:text-blue-300 text-sm">
            Add website URLs to compare flight prices across multiple platforms. Our system will fetch and display prices from all added sources for easy comparison.
          </AlertDescription>
        </Alert>

        {/* Current Sources */}
        <div>
          <h3 className="font-semibold mb-3">Active Comparison Sources ({sources.length})</h3>
          <div className="space-y-2 max-h-64 overflow-y-auto">
            {sources.map((source) => (<div key={source.id} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg border border-muted">
                <div className="flex-1">
                  <p className="font-medium text-sm">{source.name}</p>
                  <p className="text-xs text-muted-foreground truncate">{source.url}</p>
                </div>
                <div className="flex items-center gap-2">
                  {source.isDefault && (<Badge variant="outline" className="text-xs">Default</Badge>)}
                  {!source.isDefault && (<Button variant="ghost" size="sm" onClick={() => removeSource(source.id)} className="h-6 w-6 p-0 hover:bg-red-50 hover:text-red-600">
                      <X className="h-4 w-4"/>
                    </Button>)}
                </div>
              </div>))}
          </div>
        </div>

        {/* Add New Source */}
        <div className="border-t pt-6">
          <h3 className="font-semibold mb-4">Add Custom Website</h3>
          <div className="space-y-4">
            <div>
              <Label htmlFor="website-name">Website Name *</Label>
              <Input id="website-name" placeholder="e.g., Agoda, CheapFlights" value={newSource.name} onChange={(e) => {
            setNewSource(prev => ({ ...prev, name: e.target.value }));
            setErrors(prev => ({ ...prev, name: '' }));
        }} className={errors.name ? 'border-destructive' : ''}/>
              {errors.name && <p className="text-xs text-destructive mt-1">{errors.name}</p>}
            </div>

            <div>
              <Label htmlFor="website-url">Website URL *</Label>
              <Input id="website-url" placeholder="https://www.example.com" value={newSource.url} onChange={(e) => {
            setNewSource(prev => ({ ...prev, url: e.target.value }));
            setErrors(prev => ({ ...prev, url: '' }));
        }} className={errors.url ? 'border-destructive' : ''}/>
              {errors.url && <p className="text-xs text-destructive mt-1">{errors.url}</p>}
            </div>

            <Button onClick={addSource} className="w-full bg-gradient-to-r from-sapphire to-sapphire-dark hover:opacity-90">
              <Plus className="h-4 w-4 mr-2"/>
              Add Website
            </Button>
          </div>
        </div>

        {/* Info */}
        <Alert className="bg-muted/50 border-muted">
          <AlertDescription className="text-sm space-y-2">
            <p className="font-semibold">Popular Flight Booking Websites:</p>
            <ul className="list-disc list-inside text-xs text-muted-foreground space-y-1">
              <li>Skyscanner.com</li>
              <li>Google Flights</li>
              <li>Kayak.com</li>
              <li>Expedia.com</li>
              <li>Booking.com Flights</li>
              <li>Agoda.com</li>
              <li>CheapFlights.com</li>
              <li>Momondo.com</li>
            </ul>
          </AlertDescription>
        </Alert>
      </CardContent>
    </Card>);
}
