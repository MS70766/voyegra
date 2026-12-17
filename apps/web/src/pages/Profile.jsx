import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { User, Mail, Camera, Save, MapPin, Trash2, Calendar, ArrowRight } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/hooks/use-auth';
import { getSavedPlaces, removeSavedPlace, subscribeToStorage } from '@/lib/demo-storage';
import { toast } from '@/hooks/use-toast';
import { coreApi } from '@/lib/apiClient';
export default function Profile() {
    const { user, isAuthenticated, updateProfile } = useAuth();
    const navigate = useNavigate();
    const [name, setName] = useState(user?.name ?? '');
    const [email, setEmail] = useState(user?.email ?? '');
    const [avatar, setAvatar] = useState(user?.avatar ?? '');
    const [savedPlaces, setSavedPlaces] = useState([]);
    useEffect(() => {
        if (!isAuthenticated) {
            navigate('/signin', { replace: true });
            return;
        }
        const loadPins = async () => {
            const local = getSavedPlaces();
            setSavedPlaces(local);
            try {
                const res = await coreApi.get('/pins');
                const dbPins = (res.pins || []).map((p) => ({
                    id: p.id,
                    isRemote: true,
                    name: p.title,
                    country: p.country || 'India',
                    savedAt: p.createdAt
                }));
                setSavedPlaces([...dbPins, ...local]);
            } catch {}
        };
        loadPins();
        return subscribeToStorage('voyagera_saved_places', loadPins);
    }, [isAuthenticated, navigate]);
    useEffect(() => {
        setName(user?.name ?? '');
        setEmail(user?.email ?? '');
        setAvatar(user?.avatar ?? '');
    }, [user]);
    const handleSaveProfile = (event) => {
        event.preventDefault();
        if (!name.trim() || !email.trim())
            return;
        updateProfile({
            name: name.trim(),
            email: email.trim(),
            avatar: avatar.trim() || `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(email.trim())}`
        });
        toast({ title: 'Profile updated', description: 'Your profile details have been saved.' });
    };
    const handleRemovePlace = async (place) => {
        if (place.isRemote) {
            await coreApi.del(`/pins/${place.id}`).catch(() => {});
            setSavedPlaces((prev) => prev.filter((item) => item.id !== place.id));
        } else {
            removeSavedPlace(place.id);
            setSavedPlaces((prev) => prev.filter((item) => item.id !== place.id));
        }
        toast({ title: 'Place removed', description: `${place.name} was removed from My Places.` });
    };
    if (!isAuthenticated || !user)
        return null;
    return (<div className="min-h-screen bg-background py-24">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 glass rounded-full px-6 py-3 mb-6 border border-sapphire/30">
            <User className="h-5 w-5 text-sapphire"/>
            <span className="text-sm font-medium text-sapphire">Your Voyagera Account</span>
          </div>
          <h1 className="font-haglos text-3xl sm:text-4xl md:text-6xl font-bold mb-5 bg-gradient-to-r from-sapphire-light to-emerald-light bg-clip-text text-transparent">
            PROFILE SETTINGS
          </h1>
          <p className="text-lg text-muted-foreground">Manage your account details and saved travel destinations.</p>
        </div>

        <div className="max-w-4xl mx-auto grid lg:grid-cols-5 gap-8">
          <Card className="lg:col-span-2 h-fit">
            <CardHeader>
              <CardTitle className="font-haglos">Account Details</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSaveProfile} className="space-y-5">
                <div className="flex items-center gap-4 pb-4 border-b">
                  <img src={avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(email)}`} alt={name || 'Profile avatar'} className="w-16 h-16 rounded-full border-2 border-sapphire/30 bg-muted"/>
                  <div>
                    <p className="font-semibold">{name || 'Voyagera traveler'}</p>
                    <p className="text-sm text-muted-foreground">{email}</p>
                  </div>
                </div>
                <div>
                  <Label htmlFor="profile-name">Full Name</Label>
                  <div className="relative mt-2">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground"/>
                    <Input id="profile-name" value={name} onChange={(event) => setName(event.target.value)} className="pl-10" required/>
                  </div>
                </div>
                <div>
                  <Label htmlFor="profile-email">Email Address</Label>
                  <div className="relative mt-2">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground"/>
                    <Input id="profile-email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} className="pl-10" required/>
                  </div>
                </div>
                <div>
                  <Label htmlFor="profile-avatar">Avatar URL</Label>
                  <div className="relative mt-2">
                    <Camera className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground"/>
                    <Input id="profile-avatar" value={avatar} onChange={(event) => setAvatar(event.target.value)} placeholder="Optional image URL" className="pl-10"/>
                  </div>
                </div>
                <Button type="submit" className="w-full bg-gradient-to-r from-sapphire to-emerald">
                  <Save className="h-4 w-4 mr-2"/>
                  Save Profile
                </Button>
              </form>
            </CardContent>
          </Card>

          <Card className="lg:col-span-3">
            <CardHeader className="flex flex-row items-center justify-between space-y-0">
              <div>
                <CardTitle className="font-haglos">My Places</CardTitle>
                <p className="text-sm text-muted-foreground mt-1">Destinations saved from the map and AI recommendations.</p>
              </div>
              <Badge variant="secondary">{savedPlaces.length} Saved</Badge>
            </CardHeader>
            <CardContent>
              {savedPlaces.length === 0 ? (<div className="text-center py-12">
                  <MapPin className="h-12 w-12 text-muted-foreground mx-auto mb-4 opacity-60"/>
                  <h3 className="font-semibold text-lg mb-2">No saved places yet</h3>
                  <p className="text-sm text-muted-foreground mb-5">Save destinations from Explore Mode, Plan Mode, or AI Recommendations.</p>
                  <div className="flex flex-wrap justify-center gap-3">
                    <Button asChild className="bg-gradient-to-r from-sapphire to-emerald"><Link to="/location">Explore the Map</Link></Button>
                    <Button asChild variant="outline"><Link to="/ai-recommendations">Get Recommendations</Link></Button>
                  </div>
                </div>) : (<div className="space-y-3">
                  {savedPlaces.map((place) => (<div key={place.id} className="flex items-center justify-between gap-4 rounded-lg border p-4">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <MapPin className="h-4 w-4 text-sapphire shrink-0"/>
                          <p className="font-semibold truncate">{place.name}</p>
                        </div>
                        <p className="text-sm text-muted-foreground">{place.country}</p>
                        <p className="text-xs text-muted-foreground mt-1">Saved {new Date(place.savedAt).toLocaleDateString()}</p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <Button asChild size="sm" variant="outline"><Link to={`/accommodation?destination=${encodeURIComponent(place.name)}`}><ArrowRight className="h-4 w-4 mr-1"/> Hotels</Link></Button>
                        <Button size="icon" variant="ghost" onClick={() => handleRemovePlace(place)} aria-label={`Remove ${place.name}`}><Trash2 className="h-4 w-4 text-destructive"/></Button>
                      </div>
                    </div>))}
                </div>)}
            </CardContent>
          </Card>
        </div>

        <div className="max-w-4xl mx-auto flex justify-center">
          <Button asChild variant="outline"><Link to="/booking-history"><Calendar className="h-4 w-4 mr-2"/>View Booking History</Link></Button>
        </div>
      </div>
    </div>);
}
