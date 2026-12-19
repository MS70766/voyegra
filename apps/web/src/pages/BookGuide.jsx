import { useState, useEffect, useRef } from 'react';
import { Bot, Users, MapPin, Star, ChevronRight, Shield, Award, Globe, ArrowLeft, CheckCircle, Mic, MicOff, Volume2, VolumeX, Loader2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { GuidePaymentForm } from '@/components/GuidePaymentForm';
import { useAuth } from '@/hooks/use-auth';
import { useNavigate } from 'react-router-dom';
import { formatPrice } from '@/lib/currency';
import { addBooking } from '@/lib/demo-storage';
import { aiApi, coreApi } from '@/lib/apiClient';
const humanGuides = [
    {
        id: 1,
        name: 'Elena Rodriguez',
        location: 'Barcelona, Spain',
        specialties: ['Cultural Tours', 'Food & Wine', 'Architecture'],
        rating: 4.9,
        reviews: 127,
        price: 85,
        languages: ['Spanish', 'English', 'French'],
        verified: true,
        description: 'Expert local guide with 8 years of experience showcasing Barcelona\'s hidden gems and cultural heritage.'
    },
    {
        id: 2,
        name: 'Hiroshi Tanaka',
        location: 'Tokyo, Japan',
        specialties: ['Traditional Culture', 'Technology Tours', 'Cherry Blossom'],
        rating: 4.8,
        reviews: 89,
        price: 95,
        languages: ['Japanese', 'English'],
        verified: true,
        description: 'Licensed guide specializing in both traditional and modern Tokyo experiences.'
    },
    {
        id: 3,
        name: 'Sarah Mitchell',
        location: 'London, UK',
        specialties: ['Historical Tours', 'Museums', 'Royal Attractions'],
        rating: 4.9,
        reviews: 156,
        price: 75,
        languages: ['English', 'German'],
        verified: true,
        description: 'History graduate with extensive knowledge of London\'s rich heritage and royal history.'
    }
];
const aiAssistantFeatures = [
    {
        icon: Globe,
        title: 'Trip Planning Companion',
        description: 'Ask planning questions and receive an immediate, locally generated demo response.'
    },
    {
        icon: Bot,
        title: 'Preference-Based Ideas',
        description: 'Suggestions use your destination and interests to shape the conversation.'
    },
    {
        icon: MapPin,
        title: 'Destination Guidance',
        description: 'Explore itinerary prompts and destination ideas; this is not turn-by-turn navigation.'
    },
    {
        icon: Shield,
        title: 'Practical Reminders',
        description: 'Get planning checklist prompts and check official sources for current safety or weather updates.'
    }
];
function mapPostgresGuide(g) {
    const hourlyInr = Number(g.hourlyRateInr || 1200);
    return {
        id: g.id,
        name: g.fullName,
        location: `${g.city}, India`,
        specialties: Array.isArray(g.specialties) && g.specialties.length ? g.specialties : ['Heritage Walks', 'Local Culture'],
        rating: Number(g.rating || 4.8),
        reviews: Number(g.reviewCount || 64),
        price: Math.round((hourlyInr / 82) * 100) / 100,
        hourlyRateInr: hourlyInr,
        languages: Array.isArray(g.languages) && g.languages.length ? g.languages : ['English', 'Hindi'],
        image: g.avatarUrl || `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(g.fullName)}`,
        verified: true,
        description: g.bio || `Certified local heritage and culture specialist in ${g.city}, India.`,
        slots: Array.isArray(g.slots) ? g.slots : []
    };
}

export default function BookGuide() {
    const [guidesList, setGuidesList] = useState(humanGuides);
    const [upscCities, setUpscCities] = useState([]);
    const [selectedOption, setSelectedOption] = useState(null);
    const [selectedGuide, setSelectedGuide] = useState(null);
    const [bookingStep, setBookingStep] = useState('options');
    const [showAllGuides, setShowAllGuides] = useState(false);
    const [assistantActive, setAssistantActive] = useState(false);
    const [assistantInput, setAssistantInput] = useState('');
    const [assistantMessages, setAssistantMessages] = useState([]);
    const [assistantError, setAssistantError] = useState('');
    const [assistantLoading, setAssistantLoading] = useState(false);
    const [isListening, setIsListening] = useState(false);
    const [formatStyle, setFormatStyle] = useState('points');

    const [speakingIdx, setSpeakingIdx] = useState(null);
    const [loadingAudioIdx, setLoadingAudioIdx] = useState(null);
    const [voiceStyle, setVoiceStyle] = useState('en-IN-NeerjaExpressiveNeural');
    const audioRef = useRef(null);
    const audioUrlRef = useRef('');
    const audioAbortRef = useRef(null);
    const storyAudioCacheRef = useRef(new Map());

    const stopSpeech = () => {
        if (audioAbortRef.current) {
            audioAbortRef.current.abort();
            audioAbortRef.current = null;
        }
        if (audioRef.current) {
            audioRef.current.pause();
            audioRef.current.src = '';
            audioRef.current = null;
        }
        if (audioUrlRef.current) {
            URL.revokeObjectURL(audioUrlRef.current);
            audioUrlRef.current = '';
        }
        setSpeakingIdx(null);
        setLoadingAudioIdx(null);
    };

    useEffect(() => {
        return () => stopSpeech();
    }, []);

    const playAudioBlob = async (blob, idx) => {
        const url = URL.createObjectURL(blob);
        audioUrlRef.current = url;
        const audio = new Audio(url);
        audioRef.current = audio;
        audio.onended = () => stopSpeech();
        audio.onerror = () => {
            stopSpeech();
            setAssistantError('Unable to play voice narration. Please tap Tell Story again.');
        };
        setLoadingAudioIdx(null);
        setSpeakingIdx(idx);
        await audio.play();
    };

    const toggleSpeakMessage = async (text, idx) => {
        if (speakingIdx === idx || loadingAudioIdx === idx) {
            stopSpeech();
            return;
        }
        stopSpeech();
        setAssistantError('');

        const cleanInput = String(text || '').trim();
        if (!cleanInput) return;

        const cacheKey = `${voiceStyle}::${cleanInput}`;
        const cachedBlob = storyAudioCacheRef.current.get(cacheKey);
        if (cachedBlob) {
            try {
                await playAudioBlob(cachedBlob, idx);
            } catch {
                stopSpeech();
                setAssistantError('Tap Tell Story once more to start playback.');
            }
            return;
        }

        const aiBase = (import.meta.env.VITE_AI_BASE || '/ai').trim();
        const controller = new AbortController();
        audioAbortRef.current = controller;
        setLoadingAudioIdx(idx);

        try {
            const response = await fetch(`${aiBase}/speak`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                signal: controller.signal,
                body: JSON.stringify({
                    text: cleanInput,
                    city: formData.destination.trim(),
                    voice: voiceStyle,
                    storyMode: true
                })
            });
            if (!response.ok) {
                const errData = await response.json().catch(() => ({}));
                throw new Error(errData?.detail || errData?.error || `Voice service failed (${response.status})`);
            }
            const blob = await response.blob();
            if (audioAbortRef.current !== controller) return;
            audioAbortRef.current = null;
            if (storyAudioCacheRef.current.size >= 10) {
                const oldest = storyAudioCacheRef.current.keys().next().value;
                storyAudioCacheRef.current.delete(oldest);
            }
            storyAudioCacheRef.current.set(cacheKey, blob);
            try {
                await playAudioBlob(blob, idx);
            } catch {
                stopSpeech();
                setAssistantError('Story audio is ready — tap Tell Story again to play it.');
            }
        } catch (err) {
            if (err?.name === 'AbortError') return;
            stopSpeech();
            setAssistantError(err?.message || 'Unable to generate voice narration right now.');
        }
    };

    const toggleVoiceInput = () => {
        if (typeof window === 'undefined') return;
        const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (!SpeechRec) {
            setAssistantError('Voice input is not supported in this browser. Try Chrome or Edge.');
            return;
        }
        if (isListening) {
            setIsListening(false);
            return;
        }
        try {
            const recognition = new SpeechRec();
            recognition.lang = 'en-IN';
            recognition.interimResults = false;
            recognition.maxAlternatives = 1;
            setIsListening(true);
            setAssistantError('');
            recognition.onresult = (event) => {
                const transcript = event.results?.[0]?.[0]?.transcript || '';
                if (transcript) {
                    setAssistantInput((prev) => (prev ? `${prev} ${transcript}` : transcript));
                }
            };
            recognition.onerror = () => setIsListening(false);
            recognition.onend = () => setIsListening(false);
            recognition.start();
        } catch {
            setIsListening(false);
        }
    };
    const [activeGuideBookings, setActiveGuideBookings] = useState([]);
    const [bookingError, setBookingError] = useState('');
    const [guideSearchError, setGuideSearchError] = useState('');
    const [formData, setFormData] = useState({
        destination: '',
        date: '',
        duration: '',
        groupSize: '',
        budget: '',
        language: '',
        interests: '',
        specialRequests: ''
    });
    const { isAuthenticated } = useAuth();
    const refreshGuideBookings = () => { if (!isAuthenticated) { setActiveGuideBookings([]); return; } coreApi.get('/checkout/my-bookings?type=GUIDE').then((r) => setActiveGuideBookings(r.bookings || [])).catch(() => {}); };
    useEffect(() => { refreshGuideBookings(); }, [isAuthenticated]);
    useEffect(() => { aiApi.get('/monuments').then((res) => { if (Array.isArray(res.monuments)) { const unique = Array.from(new Set(res.monuments.map((m) => m.city).filter(Boolean))); setUpscCities(unique); } }).catch(() => {}); }, []);
    useEffect(() => { let active = true; const loadGuides = async () => { try { const res = await coreApi.get('/guides?limit=50'); if (active && Array.isArray(res.guides) && res.guides.length > 0) setGuidesList(res.guides.map(mapPostgresGuide)); } catch { await new Promise((r) => setTimeout(r, 1200)); try { const retry = await coreApi.get('/guides?limit=50'); if (active && Array.isArray(retry.guides) && retry.guides.length > 0) setGuidesList(retry.guides.map(mapPostgresGuide)); } catch {} } }; loadGuides(); return () => { active = false; }; }, []);
    const navigate = useNavigate();
    const handleInputChange = (field, value) => {
        setFormData(prev => ({ ...prev, [field]: value }));
    };
    const fetchUpscGuide = async (dest, customQuestion, requestedStyle) => {
        const styleToUse = requestedStyle || formatStyle;
        const promptQuestion = customQuestion ||
            `Provide verified UPSC heritage archive details for ${dest}${formData.interests.trim() ? ` focusing on ${formData.interests.trim()}` : ''}`;
        return aiApi.post('/ask', {
            question: promptQuestion,
            city: dest,
            formatStyle: styleToUse,
            strictUpscOnly: true
        });
    };

    const activateAssistant = async (overrideStyle, overrideDest) => {
        const dest = (typeof overrideDest === 'string' ? overrideDest : formData.destination).trim();
        if (!dest) {
            setAssistantError('Add a destination so your assistant can tailor its suggestions.');
            return;
        }
        setAssistantError('');
        setAssistantActive(true);
        setAssistantLoading(true);
        setAssistantMessages([{
            role: 'assistant',
            text: `Retrieving verified UPSC heritage records for ${dest}...`
        }]);
        try {
            const res = await fetchUpscGuide(dest, '', overrideStyle);
            setAssistantMessages([{
                role: 'assistant',
                text: res.answer || `No verified UPSC archive entry found for ${dest}.`
            }]);
        } catch (err) {
            setAssistantMessages([{
                role: 'assistant',
                text: `AI Engine notice: ${err?.message || 'Unable to reach AI Engine.'}`
            }]);
        } finally {
            setAssistantLoading(false);
        }
    };

    const sendAssistantMessage = async () => {
        const question = assistantInput.trim();
        if (!question || assistantLoading)
            return;
        stopSpeech();
        const dest = formData.destination.trim();
        setAssistantMessages(prev => [...prev, { role: 'traveler', text: question }]);
        setAssistantInput('');
        setAssistantLoading(true);
        try {
            const scopedQuestion = dest && !question.toLowerCase().includes(dest.toLowerCase()) ? `${question} (${dest})` : question;
            const res = await fetchUpscGuide(dest, scopedQuestion, formatStyle);
            const replyText = res.answer || 'No verified UPSC archive entry found.';
            setAssistantMessages(prev => [...prev, { role: 'assistant', text: replyText }]);
        } catch (err) {
            setAssistantMessages(prev => [...prev, { role: 'assistant', text: `AI Engine notice: ${err?.message || 'Unable to reach AI Engine.'}` }]);
        } finally {
            setAssistantLoading(false);
        }
    };
        const beginGuideBooking = (guide) => {
        if (!isAuthenticated) {
            navigate('/signin', { state: { from: '/book-guide' } });
            return;
        }
        setSelectedGuide(guide);
        setBookingError('');
        setFormData(prev => ({
            ...prev,
            destination: prev.destination || guide.location
        }));
        setBookingStep('details');
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };
    const findGuideForRequest = (event) => {
        event.preventDefault();
        if (!isAuthenticated) {
            navigate('/signin', { state: { from: '/book-guide' } });
            return;
        }
        const query = formData.destination.trim().toLowerCase();
        if (!query) {
            setGuideSearchError('Enter a destination city to find a suitable guide.');
            return;
        }

        const destinationMatches = guidesList.filter((guide) => {
            const cityPart = guide.location.split(',')[0].trim().toLowerCase();
            return (
                guide.location.toLowerCase().includes(query) ||
                query.includes(cityPart) ||
                guide.specialties.some((s) => s.toLowerCase().includes(query)) ||
                guide.name.toLowerCase().includes(query)
            );
        });

        if (destinationMatches.length === 0) {
            const availableCities = Array.from(new Set(guidesList.map((g) => g.location.split(',')[0].trim()))).join(', ');
            setGuideSearchError(`No verified guide is available in "${formData.destination}". Available cities: ${availableCities}.`);
            document.getElementById('available-guides')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
            return;
        }

        const interestTokens = formData.interests.toLowerCase().split(/[^a-z0-9]+/).filter((t) => t.length >= 3);
        const scored = destinationMatches.map((guide) => {
            let score = 1;
            const rateInr = guide.hourlyRateInr || Math.round(guide.price * 82);
            const matchesBudget =
                !formData.budget ||
                (formData.budget === 'budget'
                    ? rateInr <= 800
                    : formData.budget === 'standard'
                      ? rateInr > 800 && rateInr <= 1000
                      : rateInr > 1000);
            if (matchesBudget) score += 3;

            const matchesLanguage =
                !formData.language ||
                formData.language === 'other' ||
                guide.languages.some((lang) => lang.toLowerCase() === formData.language.toLowerCase());
            if (matchesLanguage) score += 3;

            if (interestTokens.length > 0) {
                const haystack = `${guide.specialties.join(' ')} ${guide.description}`.toLowerCase();
                score += interestTokens.filter((tok) => haystack.includes(tok)).length;
            }
            return { guide, score };
        });

        scored.sort((a, b) => b.score - a.score || b.guide.rating - a.guide.rating);
        setGuideSearchError('');
        beginGuideBooking(scored[0].guide);
    };
    // Payment success view
    if (bookingStep === 'success') {
        if (!selectedGuide) {
            return (<div className="min-h-screen bg-background py-20">
          <section className="relative py-24 overflow-hidden">
            <div className="absolute inset-0 parallax-bg opacity-40"/>
            <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
              <div className="text-center max-w-2xl mx-auto">
                <Button onClick={() => navigate('/')}>
                  Back to Home
                </Button>
              </div>
            </div>
          </section>
        </div>);
        }
        return (<div className="min-h-screen bg-background py-20">
        <section className="relative py-24 overflow-hidden">
          <div className="absolute inset-0 parallax-bg opacity-40"/>
          <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
            <div className="text-center max-w-2xl mx-auto">
              <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-br from-emerald to-emerald-light mb-8">
                <CheckCircle className="h-10 w-10 text-white"/>
              </div>
              <h1 className="font-haglos text-3xl sm:text-4xl md:text-6xl font-bold mb-6 sm:mb-8 bg-gradient-to-r from-emerald to-emerald-light bg-clip-text text-transparent">
                BOOKING CONFIRMED
              </h1>
              <p className="text-xl text-muted-foreground leading-relaxed mb-8">
                Your demo guide booking is confirmed and has been added to your Booking History.
              </p>

              <Card className="max-w-xl mx-auto mb-8 border-emerald/20">
                <CardContent className="pt-6 space-y-4">
                  <div className="flex items-start gap-4">
                    <div className="text-left flex-1">
                      <p className="font-semibold text-lg">{selectedGuide.name}</p>
                      <p className="text-sm text-muted-foreground flex items-center gap-1 mb-2">
                        <MapPin className="h-4 w-4"/>
                        {selectedGuide.location}
                      </p>
                      <Badge className="bg-emerald/10 text-emerald border-emerald/20">Booking Confirmed</Badge>
                    </div>
                  </div>

                  <div className="pt-4 border-t space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Booking Date:</span>
                      <span className="font-medium">{formData.date || 'To be scheduled'}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Duration:</span>
                      <span className="font-medium">{formData.duration || 'To be confirmed'}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center">
                <Button className="bg-gradient-to-r from-emerald to-emerald-dark hover:opacity-90" onClick={() => navigate('/')}>
                  Back to Home
                </Button>
                <Button variant="outline" onClick={() => {
                setBookingStep('options');
                setSelectedGuide(null);
            }}>
                  Book Another Guide
                </Button>
              </div>
            </div>
          </div>
        </section>
      </div>);
    }
    if (bookingStep === 'details' && selectedGuide) {
        return (<div className="min-h-screen bg-background py-16">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-3xl">
          <button onClick={() => setBookingStep('options')} className="inline-flex items-center gap-2 text-sapphire hover:text-sapphire-dark mb-8 transition-colors">
            <ArrowLeft className="h-4 w-4"/>
            Back to guides
          </button>
          <Card className="border-emerald/20">
            <CardHeader>
              <CardTitle className="text-2xl font-haglos">Plan your guide experience</CardTitle>
              <p className="text-muted-foreground">Confirm your trip details with {selectedGuide.name} before continuing.</p>
            </CardHeader>
            <CardContent>
              <form className="space-y-6" onSubmit={(event) => {
                event.preventDefault();
                if (!formData.destination.trim() || !formData.date || !formData.duration || !formData.groupSize) {
                    setBookingError('Please choose a destination, date, duration, and group size.');
                    return;
                }
                setBookingError('');
                setBookingStep('payment');
            }}>
                <div className="rounded-xl border border-emerald/20 bg-emerald/5 p-4 flex items-center gap-4">
                  <div className="flex-1">
                    <p className="font-semibold">{selectedGuide.name}</p>
                    <p className="text-sm text-muted-foreground">{selectedGuide.location} · {formatPrice(selectedGuide.price, selectedGuide.location)}/hour</p>
                  </div>
                  <Badge className="bg-emerald/10 text-emerald">Verified guide</Badge>
                </div>

                {bookingError && <p role="alert" className="text-sm text-destructive">{bookingError}</p>}

                <div className="grid md:grid-cols-2 gap-5">
                  <div>
                    <Label htmlFor="booking-destination">Destination</Label>
                    <Input id="booking-destination" value={formData.destination} onChange={(event) => handleInputChange('destination', event.target.value)} required/>
                  </div>
                  <div>
                    <Label htmlFor="booking-date">Preferred date</Label>
                    <Input id="booking-date" type="date" min={new Date().toISOString().split('T')[0]} value={formData.date} onChange={(event) => handleInputChange('date', event.target.value)} required/>
                  </div>
                  <div>
                    <Label htmlFor="booking-duration">Duration</Label>
                    <Select value={formData.duration} onValueChange={(value) => handleInputChange('duration', value)}>
                      <SelectTrigger id="booking-duration"><SelectValue placeholder="Choose duration"/></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="4 hours">Half day (4 hours)</SelectItem>
                        <SelectItem value="8 hours">Full day (8 hours)</SelectItem>
                        <SelectItem value="2-3 days">2–3 days</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="booking-group-size">Group size</Label>
                    <Select value={formData.groupSize} onValueChange={(value) => handleInputChange('groupSize', value)}>
                      <SelectTrigger id="booking-group-size"><SelectValue placeholder="Choose group size"/></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="1-2 people">1–2 people</SelectItem>
                        <SelectItem value="3-5 people">3–5 people</SelectItem>
                        <SelectItem value="6-10 people">6–10 people</SelectItem>
                        <SelectItem value="10+ people">10+ people</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div>
                  <Label htmlFor="booking-interests">Interests or special requests</Label>
                  <Textarea id="booking-interests" value={formData.interests} onChange={(event) => handleInputChange('interests', event.target.value)} placeholder="Food, history, accessibility needs, or places you want to visit"/>
                </div>
                <Button type="submit" className="w-full bg-gradient-to-r from-emerald to-emerald-dark hover:opacity-90">Continue to demo booking</Button>
                <p className="text-xs text-muted-foreground text-center">Demo only: this flow simulates a booking and does not charge a payment method.</p>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>);
    }
    // Payment form view
    if (bookingStep === 'payment' && selectedGuide) {
        return (<div className="min-h-screen bg-background">
        <section className="relative py-24 overflow-hidden">
          <div className="absolute inset-0 parallax-bg opacity-40"/>
          <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
            <button onClick={() => {
                setBookingStep('options');
                setSelectedGuide(null);
            }} className="inline-flex items-center gap-2 text-sapphire hover:text-sapphire-dark mb-8 transition-colors">
              <ArrowLeft className="h-4 w-4"/>
              Back to Guides
            </button>

            <div className="text-center max-w-4xl mx-auto mb-12">
              <div className="inline-flex items-center gap-2 glass rounded-full px-6 py-3 mb-8 border border-sapphire/30">
                <Users className="h-5 w-5 text-sapphire"/>
                <span className="text-sm font-medium bg-gradient-to-r from-sapphire-light to-emerald-light bg-clip-text text-transparent">
                  Complete Your Booking
                </span>
              </div>
              <h1 className="font-haglos text-3xl sm:text-4xl md:text-6xl font-bold mb-6 sm:mb-8 bg-gradient-to-r from-sapphire-light to-emerald-light bg-clip-text text-transparent">
                SECURE PAYMENT
              </h1>
              <p className="text-xl text-muted-foreground leading-relaxed">
                Complete this simulated demo booking. No real payment will be processed.
              </p>
            </div>

            <GuidePaymentForm guide={selectedGuide} duration={formData.duration || '4 hours'} date={formData.date} onSuccess={async () => {
                addBooking({
                    type: 'guide',
                    title: `${selectedGuide.name} - Local Guide`,
                    destination: formData.destination || selectedGuide.location,
                    date: formData.date || 'To be scheduled',
                    duration: formData.duration || '4 hours',
                    guests: formData.groupSize || 'Not specified',
                    amount: selectedGuide.price,
                    status: 'confirmed',
                    details: 'Guide reservation confirmed.'
                });
                try {
                    const availableSlot = Array.isArray(selectedGuide.slots) ? selectedGuide.slots.find((s) => !s.isBooked) : null;
                    let bookingId = null;
                    let amountInr = (selectedGuide.hourlyRateInr || Math.round(selectedGuide.price * 82)) * 4;
                    if (availableSlot) {
                        const slotRes = await coreApi.post(`/guides/slots/${availableSlot.id}/book`, {});
                        bookingId = slotRes.bookingId;
                        amountInr = slotRes.amountInr || amountInr;
                    }
                    const session = await coreApi.post('/checkout/create-session', {
                        bookingType: 'GUIDE',
                        referenceId: availableSlot ? availableSlot.id : String(selectedGuide.id),
                        itemName: `${selectedGuide.name} (${selectedGuide.location})`,
                        amountInr
                    });
                    localStorage.setItem('voyegra_last_booking_id', session.bookingId || bookingId);
                    window.location.href = session.checkoutUrl;
                } catch {
                    setBookingStep('success');
                }
            }} onCancel={() => setBookingStep('details')}/>
          </div>
        </section>
      </div>);
    }
    return (<div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="relative py-24 overflow-hidden">
        <div className="absolute inset-0 parallax-bg opacity-40"/>
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center max-w-4xl mx-auto">
            <div className="inline-flex items-center gap-2 glass rounded-full px-6 py-3 mb-8 border border-sapphire/30">
              <Users className="h-5 w-5 text-sapphire"/>
              <span className="text-sm font-medium bg-gradient-to-r from-sapphire-light to-emerald-light bg-clip-text text-transparent">
                Expert Guidance
              </span>
            </div>
            <h1 className="font-haglos text-3xl sm:text-5xl md:text-7xl font-bold mb-8 bg-gradient-to-r from-sapphire-light to-emerald-light bg-clip-text text-transparent">
              BOOK YOUR TOUR GUIDE
            </h1>
            <p className="text-xl text-muted-foreground leading-relaxed mb-12">
              Choose between our AI-powered digital assistant or connect with verified local experts 
              to enhance your travel experience with personalized guidance.
            </p>
          </div>
        </div>
      </section>

      {/* Guide Options */}
      <section className="py-20">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-12">
            
            {/* AI Assistant Option */}
            <Card className={`cursor-pointer transition-all duration-300 border-2 ${selectedOption === 'ai'
            ? 'border-sapphire bg-sapphire/5'
            : 'border-border hover:border-sapphire/50'}`} onClick={() => setSelectedOption('ai')}>
              <CardHeader className="text-center">
                <div className="w-20 h-20 rounded-full bg-gradient-to-br from-sapphire to-sapphire-dark flex items-center justify-center mx-auto mb-6">
                  <Bot className="h-10 w-10 text-white"/>
                </div>
                <CardTitle className="text-2xl font-haglos">AI Travel Assistant</CardTitle>
                <p className="text-muted-foreground">
                  Intelligent companion for instant guidance and recommendations
                </p>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  <div className="text-center">
                    <div className="text-3xl font-bold text-sapphire mb-2">Free</div>
                    <p className="text-sm text-muted-foreground">Included with your trip</p>
                  </div>
                  
                  <div className="space-y-4">
                    {aiAssistantFeatures.map((feature, index) => (<div key={index} className="flex items-start gap-3">
                        <feature.icon className="h-5 w-5 text-sapphire mt-1 flex-shrink-0"/>
                        <div>
                          <h4 className="font-semibold text-sm">{feature.title}</h4>
                          <p className="text-xs text-muted-foreground">{feature.description}</p>
                        </div>
                      </div>))}
                  </div>

                  {selectedOption === 'ai' && (<div className="pt-6 border-t">
                      <h4 className="font-semibold mb-4">Activate AI Assistant</h4>
                      <div className="space-y-4">
                        <div>
                          <Label htmlFor="destination">Destination</Label>
                          <Input id="destination" placeholder="e.g. Agra, Jaipur, Udaipur, Mumbai..." value={formData.destination} onChange={(e) => handleInputChange('destination', e.target.value)} onClick={(e) => e.stopPropagation()}/>
<div className="flex flex-wrap gap-1.5 pt-2" onClick={(e) => e.stopPropagation()}>{(upscCities.length > 0 ? upscCities.slice(0, 6) : ["Agra", "Ahmedabad", "Delhi", "Thanjavur"]).map((c) => (<Button key={c} type="button" size="sm" variant="outline" className="h-7 text-xs" onClick={() => { handleInputChange("destination", c); if (assistantActive) activateAssistant(formatStyle, c); }}>{c}</Button>))}</div>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div>
                            <Label htmlFor="date">Travel Date</Label>
                            <Input id="date" type="date" value={formData.date} onChange={(e) => handleInputChange('date', e.target.value)}/>
                          </div>
                          <div>
                            <Label htmlFor="duration">Duration</Label>
                            <Select onValueChange={(value) => handleInputChange('duration', value)}>
                              <SelectTrigger>
                                <SelectValue placeholder="Select"/>
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="1-day">1 Day</SelectItem>
                                <SelectItem value="2-3-days">2-3 Days</SelectItem>
                                <SelectItem value="1-week">1 Week</SelectItem>
                                <SelectItem value="2-weeks">2+ Weeks</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                        </div>
                        <div>
                          <Label htmlFor="interests">Your Interests</Label>
                          <Textarea id="interests" placeholder="What interests you most? (culture, food, adventure, etc.)" value={formData.interests} onChange={(e) => handleInputChange('interests', e.target.value)}/>
                        </div>
                        <div className="space-y-3" onClick={(e) => e.stopPropagation()}>
                          <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-sapphire/20 bg-background/60 px-3 py-2">
                            <span className="text-xs font-medium text-muted-foreground">Presentation Pattern:</span>
                            <div className="flex gap-1.5">
                              <Button
                                type="button"
                                size="sm"
                                variant={formatStyle === 'points' ? 'default' : 'outline'}
                                className="h-7 text-xs"
                                onClick={() => {
                                  setFormatStyle('points');
                                  if (assistantActive && formData.destination.trim()) activateAssistant('points');
                                }}
                              >
                                Point-wise
                              </Button>
                              <Button
                                type="button"
                                size="sm"
                                variant={formatStyle === 'storyline' ? 'default' : 'outline'}
                                className="h-7 text-xs"
                                onClick={() => {
                                  setFormatStyle('storyline');
                                  if (assistantActive && formData.destination.trim()) activateAssistant('storyline');
                                }}
                              >
                                Storyline
                              </Button>
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-emerald/30 bg-background/60 px-3 py-2">
                            <span className="text-xs font-medium text-muted-foreground">Storyteller Voice:</span>
                            <div className="flex flex-wrap items-center gap-1.5">
                              <Button
                                type="button"
                                size="sm"
                                variant={voiceStyle === 'en-IN-NeerjaExpressiveNeural' ? 'default' : 'outline'}
                                className="h-7 text-xs"
                                onClick={() => { stopSpeech(); setVoiceStyle('en-IN-NeerjaExpressiveNeural'); }}
                              >
                                Warm Story
                              </Button>
                              <Button
                                type="button"
                                size="sm"
                                variant={voiceStyle === 'en-IN-NeerjaNeural' ? 'default' : 'outline'}
                                className="h-7 text-xs"
                                onClick={() => { stopSpeech(); setVoiceStyle('en-IN-NeerjaNeural'); }}
                              >
                                Calm Maps
                              </Button>
                              <Button
                                type="button"
                                size="sm"
                                variant="outline"
                                className="h-7 text-xs border-emerald/40"
                                onClick={() =>
                                  toggleSpeakMessage(
                                    'Picture this... standing outside a timeless monument just before sunrise. The air is cool, the stone slowly catches the first light, and every carving has a story waiting to be heard.',
                                    'voice-preview'
                                  )
                                }
                              >
                                {loadingAudioIdx === 'voice-preview' ? (
                                  <><Loader2 className="h-3 w-3 mr-1 animate-spin text-sapphire" /> Loading...</>
                                ) : speakingIdx === 'voice-preview' ? (
                                  <><VolumeX className="h-3 w-3 mr-1 text-destructive" /> Stop Preview</>
                                ) : (
                                  <><Volume2 className="h-3 w-3 mr-1 text-emerald" /> Preview Voice</>
                                )}
                              </Button>
                            </div>
                          </div>
                          <Button type="button" className="w-full bg-gradient-to-r from-sapphire to-sapphire-dark hover:opacity-90" onClick={() => activateAssistant(formatStyle)}>
                            {assistantActive ? 'Refresh UPSC Guide' : 'Activate AI Assistant'}
                          </Button>
                        </div>
                        {assistantError && <p role="alert" className="text-sm text-destructive">{assistantError}</p>}

                        {assistantActive && (<div className="rounded-xl border border-sapphire/20 bg-gradient-to-br from-sapphire/5 to-emerald/5 p-4 space-y-4" aria-live="polite" onClick={(e) => e.stopPropagation()}>
                            <div className="flex items-center justify-between gap-2">
                              <div className="flex items-center gap-2">
                                <Bot className="h-5 w-5 text-sapphire"/>
                                <div>
                                  <p className="font-semibold text-sm">Verified UPSC Heritage Guide — {formData.destination}</p>
                                  <p className="text-xs text-muted-foreground">
                                    {formatStyle === 'storyline' ? 'Storyline Pattern' : 'Point-wise Pattern'} · Strictly grounded in UPSC archive
                                  </p>
                                </div>
                              </div>
                            </div>
                            <div className="max-h-72 overflow-y-auto space-y-3 rounded-lg bg-background/70 p-3">
                              {assistantMessages.map((message, index) => (
                                <div key={`${message.role}-${index}`} className={`rounded-lg px-3 py-2.5 text-sm ${message.role === 'traveler' ? 'ml-8 bg-sapphire text-white' : 'mr-2 bg-muted border border-border/60'}`}>
                                  <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                                    <p className="font-medium text-xs">{message.role === 'traveler' ? 'You' : 'Voyagera UPSC Guide'}</p>
                                    {message.role === 'assistant' && !assistantLoading && (
                                      <Button
                                        type="button"
                                        size="sm"
                                        variant="outline"
                                        className="h-6 px-2 text-[11px] border-sapphire/40"
                                        onClick={() => toggleSpeakMessage(message.text, index)}
                                      >
                                        {loadingAudioIdx === index ? (
                                          <><Loader2 className="h-3 w-3 mr-1 animate-spin text-sapphire"/> Preparing…</>
                                        ) : speakingIdx === index ? (
                                          <><VolumeX className="h-3 w-3 mr-1 text-destructive"/> Stop Story</>
                                        ) : (
                                          <><Volume2 className="h-3 w-3 mr-1 text-emerald"/> Tell Story</>
                                        )}
                                      </Button>
                                    )}
                                  </div>
                                  <div className="whitespace-pre-line leading-relaxed">{message.text}</div>
                                </div>
                              ))}
                            </div>
                            <div className="flex gap-2">
                              <Input
                                value={assistantInput}
                                onChange={(event) => setAssistantInput(event.target.value)}
                                onKeyDown={(event) => {
                                  if (event.key === 'Enter') {
                                    event.preventDefault();
                                    sendAssistantMessage();
                                  }
                                }}
                                placeholder={`Ask about ${formData.destination} history, dynasty, or architecture...`}
                                aria-label="Ask the UPSC heritage assistant"
                              />
                              <Button type="button" onClick={sendAssistantMessage} disabled={!assistantInput.trim() || assistantLoading} aria-label="Send message">
                                {assistantLoading ? '...' : 'Send'}
                              </Button>
                            </div>
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <p className="text-xs text-muted-foreground">Strictly uses verified UPSC heritage records only. Tap Tell Story for a live neural narration.</p>
                                <div className="flex items-center gap-1.5">
                                  <Button
                                    type="button"
                                    size="sm"
                                    variant={voiceStyle === 'en-IN-NeerjaExpressiveNeural' ? 'default' : 'outline'}
                                    className="h-6 px-2 text-[11px]"
                                    onClick={() => { stopSpeech(); setVoiceStyle('en-IN-NeerjaExpressiveNeural'); }}
                                  >
                                    Warm Story
                                  </Button>
                                  <Button
                                    type="button"
                                    size="sm"
                                    variant={voiceStyle === 'en-IN-NeerjaNeural' ? 'default' : 'outline'}
                                    className="h-6 px-2 text-[11px]"
                                    onClick={() => { stopSpeech(); setVoiceStyle('en-IN-NeerjaNeural'); }}
                                  >
                                    Calm Maps
                                  </Button>
                                </div>
                              </div>
                          </div>)}
                      </div>
                    </div>)}
                </div>
              </CardContent>
            </Card>

            {/* Human Guide Option */}
            <Card className={`cursor-pointer transition-all duration-300 border-2 ${selectedOption === 'human'
            ? 'border-emerald bg-emerald/5'
            : 'border-border hover:border-emerald/50'}`} onClick={() => setSelectedOption('human')}>
              <CardHeader className="text-center">
                <div className="w-20 h-20 rounded-full bg-gradient-to-br from-emerald to-emerald-dark flex items-center justify-center mx-auto mb-6">
                  <Users className="h-10 w-10 text-white"/>
                </div>
                <CardTitle className="text-2xl font-haglos">Local Expert Guides</CardTitle>
                <p className="text-muted-foreground">
                  Connect with verified local professionals for personalized experiences
                </p>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  <div className="text-center">
                    <div className="text-3xl font-bold text-emerald mb-2">$45-95</div>
                    <p className="text-sm text-muted-foreground">Per hour, per group</p>
                  </div>
                  
                  <div className="space-y-4">
                    <div className="flex items-start gap-3">
                      <Award className="h-5 w-5 text-emerald mt-1 flex-shrink-0"/>
                      <div>
                        <h4 className="font-semibold text-sm">Verified Experts</h4>
                        <p className="text-xs text-muted-foreground">Licensed and background-checked professionals</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <MapPin className="h-5 w-5 text-emerald mt-1 flex-shrink-0"/>
                      <div>
                        <h4 className="font-semibold text-sm">Local Knowledge</h4>
                        <p className="text-xs text-muted-foreground">Insider access to hidden gems and exclusive spots</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <Globe className="h-5 w-5 text-emerald mt-1 flex-shrink-0"/>
                      <div>
                        <h4 className="font-semibold text-sm">Multiple Languages</h4>
                        <p className="text-xs text-muted-foreground">Communicate in your preferred language</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <Shield className="h-5 w-5 text-emerald mt-1 flex-shrink-0"/>
                      <div>
                        <h4 className="font-semibold text-sm">Safety & Insurance</h4>
                        <p className="text-xs text-muted-foreground">Fully insured with 24/7 support</p>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Available Human Guides */}
      {selectedOption === 'human' && (<section id="available-guides" className="py-20 bg-muted/30 scroll-mt-24">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
              <h2 className="font-haglos text-2xl sm:text-3xl md:text-4xl font-bold mb-4 bg-gradient-to-r from-emerald to-emerald-light bg-clip-text text-transparent">
                Available Expert Guides
              </h2>
              <p className="text-muted-foreground max-w-2xl mx-auto">
                Browse our verified local experts and book the perfect guide for your destination
              </p>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {guidesList.map((guide) => (<Card key={guide.id} className="overflow-hidden hover:shadow-xl transition-all duration-300 travel-card">
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <div className="flex flex-wrap items-center gap-2 mb-1">
                          <h3 className="font-semibold text-lg">{guide.name}</h3>
                          {guide.verified && (<Badge className="bg-emerald/15 text-emerald border border-emerald/30 text-xs">
                              <Shield className="h-3 w-3 mr-1"/>
                              Verified
                            </Badge>)}
                        </div>
                        <p className="text-sm text-muted-foreground flex items-center gap-1">
                          <MapPin className="h-4 w-4"/>
                          {guide.location}
                        </p>
                      </div>
                      <div className="text-right">
                        <div className="flex items-center gap-1 mb-1">
                          <Star className="h-4 w-4 fill-yellow-400 text-yellow-400"/>
                          <span className="font-semibold">{guide.rating}</span>
                        </div>
                        <p className="text-xs text-muted-foreground">({guide.reviews} reviews)</p>
                      </div>
                    </div>

                    <p className="text-sm text-muted-foreground mb-4">{guide.description}</p>

                    <div className="space-y-3 mb-4">
                      <div>
                        <p className="text-sm font-medium mb-2">Specialties:</p>
                        <div className="flex flex-wrap gap-1">
                          {guide.specialties.map((specialty, index) => (<Badge key={index} variant="secondary" className="text-xs">
                              {specialty}
                            </Badge>))}
                        </div>
                      </div>
                      
                      <div>
                        <p className="text-sm font-medium mb-2">Languages:</p>
                        <p className="text-sm text-muted-foreground">{guide.languages.join(', ')}</p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t">
                      <div>
                        <span className="text-2xl font-bold text-emerald">{formatPrice(guide.price, guide.location)}</span>
                        <span className="text-sm text-muted-foreground">/hour</span>
                      </div>
                      <Button className="bg-gradient-to-r from-emerald to-emerald-dark hover:opacity-90" onClick={() => beginGuideBooking(guide)}>
                      Book Guide
                      <ChevronRight className="h-4 w-4 ml-1"/>
                    </Button>
                    </div>
                  </CardContent>
                </Card>))}
            </div>

            </div>
        </section>)}

      {/* Booking Form for Human Guides */}
      {selectedOption === 'human' && (<section className="py-20">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-4xl">
            <Card>
              <CardHeader>
                <CardTitle className="text-2xl font-haglos text-center">Book Your Local Guide</CardTitle>
                <p className="text-center text-muted-foreground">
                  Fill out the details below and we'll connect you with the perfect guide
                </p>
              </CardHeader>
              <CardContent>
                <form className="space-y-6" onSubmit={findGuideForRequest}>
                  {guideSearchError && <p role="alert" className="text-sm text-destructive">{guideSearchError}</p>}
                  <div className="grid md:grid-cols-2 gap-6">
                    <div>
                      <Label htmlFor="guide-destination">Destination</Label>
                      <Input id="guide-destination" placeholder="e.g. Agra, Jaipur, Delhi, Ahmedabad, Udaipur..." value={formData.destination} onChange={(event) => { handleInputChange('destination', event.target.value); setGuideSearchError(''); }} required/>
                      <div className="flex flex-wrap gap-1.5 pt-2">
                        {Array.from(new Set(guidesList.map((g) => g.location.split(',')[0].trim()))).map((city) => (
                          <Button key={city} type="button" size="sm" variant="outline" className="h-7 text-xs" onClick={() => { handleInputChange('destination', city); setGuideSearchError(''); }}>
                            {city}
                          </Button>
                        ))}
                      </div>
                    </div>
                    <div>
                      <Label htmlFor="guide-date">Preferred Date</Label>
                      <Input id="guide-date" type="date" min={new Date().toISOString().split('T')[0]} value={formData.date} onChange={(event) => handleInputChange('date', event.target.value)}/>
                    </div>
                  </div>

                  <div className="grid md:grid-cols-3 gap-6">
                    <div>
                      <Label htmlFor="guide-duration">Duration</Label>
                      <Select value={formData.duration} onValueChange={(value) => handleInputChange('duration', value)}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select duration"/>
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="4 hours">Half Day (4 hours)</SelectItem>
                          <SelectItem value="8 hours">Full Day (8 hours)</SelectItem>
                          <SelectItem value="2-3 days">Multi-day</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label htmlFor="guide-group">Group Size</Label>
                      <Select value={formData.groupSize} onValueChange={(value) => handleInputChange('groupSize', value)}>
                        <SelectTrigger>
                          <SelectValue placeholder="Group size"/>
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="1-2 people">1-2 people</SelectItem>
                          <SelectItem value="3-5 people">3-5 people</SelectItem>
                          <SelectItem value="6-10 people">6-10 people</SelectItem>
                          <SelectItem value="10+ people">10+ people</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label htmlFor="guide-budget">Budget Range</Label>
                      <Select value={formData.budget} onValueChange={(value) => handleInputChange('budget', value)}>
                        <SelectTrigger>
                          <SelectValue placeholder="Budget"/>
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="budget">₹500 – ₹800/hour</SelectItem>
                          <SelectItem value="standard">₹800 – ₹1,000/hour</SelectItem>
                          <SelectItem value="premium">₹1,000+/hour</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="guide-interests">Interests & Preferences</Label>
                    <Textarea id="guide-interests" value={formData.interests} onChange={(event) => handleInputChange('interests', event.target.value)} placeholder="Tell us about your interests, special requirements, accessibility needs, or specific places you'd like to visit..." rows={4}/>
                  </div>

                  <div>
                    <Label htmlFor="guide-language">Preferred Language</Label>
                    <Select value={formData.language} onValueChange={(value) => handleInputChange('language', value)}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select language"/>
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="english">English</SelectItem>
                        <SelectItem value="hindi">Hindi</SelectItem>
                        <SelectItem value="gujarati">Gujarati</SelectItem>
                        <SelectItem value="marathi">Marathi</SelectItem>
                        <SelectItem value="rajasthani">Rajasthani</SelectItem>
                        <SelectItem value="french">French</SelectItem>
                        <SelectItem value="german">German</SelectItem>
                        <SelectItem value="other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="pt-6">
                    <Button type="submit" className="w-full bg-gradient-to-r from-emerald to-emerald-dark hover:opacity-90 text-lg py-6">
                      Find My Perfect Guide
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          </div>
        </section>)}
      {isAuthenticated && activeGuideBookings.length > 0 && (
        <section className="py-12 border-t bg-muted/20">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-4xl space-y-4">
            <h2 className="font-haglos text-2xl font-bold">Your Guide Reservations</h2>
            <p className="text-sm text-muted-foreground">Manage your active local guide bookings or cancel a reserved slot.</p>
            {activeGuideBookings.map((b) => (
              <Card key={b.id} className="border-emerald/20">
                <CardContent className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <p className="font-semibold">{b.title}</p>
                      <Badge variant={b.status === 'CANCELED' ? 'destructive' : 'default'}>{b.status}</Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">{b.subtitle} · {b.formattedAmount}</p>
                  </div>
                  {b.canCancel && (
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={async () => {
                        if (!window.confirm('Cancel this guide booking and release the reserved time slot?')) return;
                        try {
                          await coreApi.post(`/checkout/cancel/${b.id}`, {});
                          refreshGuideBookings();
                          coreApi.get('/guides?limit=50').then((res) => {
                            if (Array.isArray(res.guides) && res.guides.length > 0) setGuidesList(res.guides.map(mapPostgresGuide));
                          }).catch(() => {});
                        } catch (err) {
                          alert(err?.message || 'Unable to cancel guide booking.');
                        }
                      }}
                    >
                      Cancel Guide Booking
                    </Button>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </section>
      )}
    </div>);
}