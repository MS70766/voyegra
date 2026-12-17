import { useEffect, useState } from 'react';
import { Bot, MapPin, Calendar, DollarSign, Clock, Heart, Star, ChevronRight, Sparkles, Plane } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Checkbox } from '@/components/ui/checkbox';
import { Slider } from '@/components/ui/slider';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/hooks/use-auth';
import { useNavigate } from 'react-router-dom';
import { getSavedPlaces, savePlace, subscribeToStorage } from '@/lib/demo-storage';
import { toast } from '@/hooks/use-toast';
import { aiApi, coreApi } from '@/lib/apiClient';

const questionnaire = [
    {
        id: 'travelType',
        title: 'What type of travel experience are you looking for?',
        type: 'radio',
        options: [
            { value: 'adventure', label: 'Adventure & Exploration', icon: '🧭' },
            { value: 'relaxation', label: 'Relaxation & Wellness', icon: '🌿' },
            { value: 'cultural', label: 'Cultural & Historical', icon: '🏛️' },
            { value: 'city', label: 'City & Urban Experience', icon: '🏙️' },
            { value: 'nature', label: 'Nature & Wildlife', icon: '🌲' },
            { value: 'luxury', label: 'Luxury & Premium', icon: '✨' }
        ]
    },
    {
        id: 'continent',
        title: 'Which continent would you like to explore?',
        type: 'radio',
        options: [
            { value: 'europe', label: 'Europe', icon: '🌍' },
            { value: 'asia', label: 'Asia', icon: '🌏' },
            { value: 'africa', label: 'Africa', icon: '🌍' },
            { value: 'northamerica', label: 'North America', icon: '🌎' },
            { value: 'southamerica', label: 'South America', icon: '🌎' },
            { value: 'oceania', label: 'Oceania', icon: '🌏' },
            { value: 'any', label: 'No Preference', icon: '🌐' }
        ]
    },
    {
        id: 'budget',
        title: 'What is your travel budget range? (per person)',
        type: 'slider',
        min: 500,
        max: 10000,
        step: 250,
        defaultValue: [2000, 5000]
    },
    {
        id: 'duration',
        title: 'How long do you plan to travel?',
        type: 'radio',
        options: [
            { value: '3-5-days', label: '3-5 Days (Weekend Trip)' },
            { value: '1-week', label: '1 Week' },
            { value: '2-weeks', label: '2 Weeks' },
            { value: '3-4-weeks', label: '3-4 Weeks' },
            { value: '1-month-plus', label: '1 Month or More' }
        ]
    },
    {
        id: 'season',
        title: 'When do you prefer to travel?',
        type: 'radio',
        options: [
            { value: 'spring', label: 'Spring (Mar-May)', icon: '🌸' },
            { value: 'summer', label: 'Summer (Jun-Aug)', icon: '☀️' },
            { value: 'autumn', label: 'Autumn (Sep-Nov)', icon: '🍂' },
            { value: 'winter', label: 'Winter (Dec-Feb)', icon: '❄️' },
            { value: 'flexible', label: 'Flexible', icon: '📅' }
        ]
    },
    {
        id: 'interests',
        title: 'What interests you most? (Select all that apply)',
        type: 'checkbox',
        options: [
            { value: 'food', label: 'Food & Cuisine' },
            { value: 'history', label: 'History & Museums' },
            { value: 'nightlife', label: 'Nightlife & Entertainment' },
            { value: 'shopping', label: 'Shopping' },
            { value: 'art', label: 'Art & Culture' },
            { value: 'architecture', label: 'Architecture' },
            { value: 'festivals', label: 'Festivals & Events' },
            { value: 'photography', label: 'Photography' }
        ]
    },
    {
        id: 'accommodation',
        title: 'What type of accommodation do you prefer?',
        type: 'radio',
        options: [
            { value: 'luxury', label: 'Luxury Hotels' },
            { value: 'boutique', label: 'Boutique Hotels' },
            { value: 'standard', label: 'Standard Hotels' },
            { value: 'hostel', label: 'Hostels' },
            { value: 'airbnb', label: 'Airbnb/Vacation Rentals' },
            { value: 'mixed', label: 'Mix of Different Types' }
        ]
    },
    {
        id: 'groupSize',
        title: 'How many people will be traveling?',
        type: 'radio',
        options: [
            { value: 'solo', label: 'Solo Travel' },
            { value: 'couple', label: 'Couple (2 people)' },
            { value: 'small-group', label: 'Small Group (3-5 people)' },
            { value: 'large-group', label: 'Large Group (6+ people)' },
            { value: 'family', label: 'Family with Children' }
        ]
    },
    {
        id: 'travelStyle',
        title: 'What describes your travel style?',
        type: 'radio',
        options: [
            { value: 'planned', label: 'Highly Planned & Organized' },
            { value: 'semi-planned', label: 'Semi-Planned with Flexibility' },
            { value: 'spontaneous', label: 'Spontaneous & Flexible' },
            { value: 'guided', label: 'Prefer Guided Tours' },
            { value: 'independent', label: 'Completely Independent' }
        ]
    },
    {
        id: 'activities',
        title: 'What activities do you enjoy? (Select all that apply)',
        type: 'checkbox',
        options: [
            { value: 'hiking', label: 'Hiking & Trekking' },
            { value: 'beach', label: 'Beach Activities' },
            { value: 'water-sports', label: 'Water Sports' },
            { value: 'skiing', label: 'Skiing/Winter Sports' },
            { value: 'cycling', label: 'Cycling' },
            { value: 'wildlife', label: 'Wildlife Watching' },
            { value: 'extreme', label: 'Extreme Sports' },
            { value: 'spa', label: 'Spa & Wellness' }
        ]
    }
];

const sampleRecommendations = [
    {
        id: '1',
        destination: 'Agra (Taj Mahal)',
        country: 'India',
        continent: 'Asia',
        rating: 4.9,
        matchScore: 95,
        estimatedCost: 1800,
        bestTime: 'October - March',
        duration: '3-5 days',
        highlights: ['Taj Mahal', 'Mughal Architecture', 'Agra Fort', 'Verified Local Guides'],
        description: 'Explore Shah Jahan’s white marble masterpiece on the Yamuna banks with curated heritage guides and verified local stays.',
        tags: ['Cultural', 'Historical', 'Architecture', 'Verified RAG']
    },
    {
        id: '2',
        destination: 'Udaipur',
        country: 'India',
        continent: 'Asia',
        rating: 4.8,
        matchScore: 91,
        estimatedCost: 2100,
        bestTime: 'October - March',
        duration: '5-7 days',
        highlights: ['Lake Pichola', 'City Palace', 'Heritage Stays', 'Rajasthani Cuisine'],
        description: 'Discover lakeside palaces, heritage boutique stays, and vibrant cultural trails in the City of Lakes.',
        tags: ['Heritage', 'Architecture', 'Food', 'Boutique']
    },
    {
        id: '3',
        destination: 'Thanjavur (Brihadisvara Temple)',
        country: 'India',
        continent: 'Asia',
        rating: 4.9,
        matchScore: 88,
        estimatedCost: 1900,
        bestTime: 'November - February',
        duration: '4-6 days',
        highlights: ['Chola Dravidian Architecture', 'UNESCO World Heritage', 'Bronze Sculptures', 'Temple Trails'],
        description: 'Experience Rajaraja Chola I’s monumental granite temple architecture and South Indian cultural heritage.',
        tags: ['Cultural', 'Architecture', 'History', 'Guided']
    }
];

export default function AIRecommendations() {
    const [currentStep, setCurrentStep] = useState(0);
    const [answers, setAnswers] = useState({});
    const [isComplete, setIsComplete] = useState(false);
    const [recommendations, setRecommendations] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [savedRecommendationIds, setSavedRecommendationIds] = useState([]);
    const { isAuthenticated } = useAuth();
    const navigate = useNavigate();
    const progress = ((currentStep + 1) / questionnaire.length) * 100;

    useEffect(() => {
        const syncSavedRecommendations = () => {
            const savedIds = getSavedPlaces()
                .filter((place) => place.placeId.startsWith('ai-'))
                .map((place) => place.placeId.replace('ai-', ''));
            setSavedRecommendationIds(savedIds);
        };
        syncSavedRecommendations();
        return subscribeToStorage('voyagera_saved_places', syncSavedRecommendations);
    }, []);

    const saveRecommendation = (recommendation) => {
        if (!isAuthenticated) {
            navigate('/signin');
            return;
        }
        const result = savePlace({
            placeId: `ai-${recommendation.id}`,
            name: `${recommendation.destination}, ${recommendation.country}`,
            country: recommendation.country,
            lat: 0,
            lng: 0,
            description: recommendation.description,
            category: 'destination',
            highlights: recommendation.highlights,
            bestTime: recommendation.bestTime
        });
        coreApi.post('/pins', {
            title: `${recommendation.destination}, ${recommendation.country}`,
            city: recommendation.destination.split('(')[0].trim(),
            country: recommendation.country || 'India',
            category: 'ATTRACTION',
            latitude: 22.5,
            longitude: 78.5,
            notes: recommendation.description
        }).catch(() => {});

        if (result.created) {
            setSavedRecommendationIds(getSavedPlaces()
                .filter((place) => place.placeId.startsWith('ai-'))
                .map((place) => place.placeId.replace('ai-', '')));
            toast({ title: 'Recommendation saved', description: `${recommendation.destination} is now in My Places.` });
        }
        else {
            toast({ title: 'Already saved', description: `${recommendation.destination} is already in My Places.` });
        }
    };

    const handleAnswer = (questionId, value) => {
        setAnswers(prev => ({ ...prev, [questionId]: value }));
    };

    const nextStep = () => {
        if (currentStep < questionnaire.length - 1) {
            setCurrentStep(prev => prev + 1);
        }
        else {
            generateRecommendations();
        }
    };

    const prevStep = () => {
        if (currentStep > 0) {
            setCurrentStep(prev => prev - 1);
        }
    };

    const generateRecommendations = async () => {
        setIsLoading(true);
        try {
            const res = await aiApi.post('/recommend-quiz', { answers });
            const items = Array.isArray(res.recommendations) && res.recommendations.length > 0
                ? res.recommendations.map((item, idx) => ({
                    ...item,
                    id: String(item.id || idx + 1)
                }))
                : sampleRecommendations;
            setRecommendations(items);
        }
        catch {
            setRecommendations(sampleRecommendations);
        }
        finally {
            setIsComplete(true);
            setIsLoading(false);
        }
    };

    const restartQuestionnaire = () => {
        setCurrentStep(0);
        setAnswers({});
        setIsComplete(false);
        setRecommendations([]);
    };

    if (isLoading) {
        return (<div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center max-w-md">
          <div className="w-20 h-20 rounded-full bg-gradient-to-br from-sapphire to-emerald mx-auto mb-8 flex items-center justify-center">
            <Bot className="h-10 w-10 text-white animate-pulse"/>
          </div>
          <h2 className="font-haglos text-3xl font-bold mb-4 bg-gradient-to-r from-sapphire to-emerald bg-clip-text text-transparent">
            AI Processing Your Preferences
          </h2>
          <p className="text-muted-foreground mb-8">
            Our advanced AI is analyzing your responses to create personalized travel recommendations...
          </p>
          <div className="space-y-4">
            <div className="w-full bg-muted rounded-full h-2">
              <div className="bg-gradient-to-r from-sapphire to-emerald h-2 rounded-full animate-pulse" style={{ width: '60%' }}/>
            </div>
            <div className="text-sm text-muted-foreground">
              Analyzing preferences • Finding matches • Calculating scores
            </div>
          </div>
        </div>
      </div>);
    }

    if (isComplete) {
        return (<div className="min-h-screen bg-background">
        {/* Results Header */}
        <section className="relative py-24 overflow-hidden">
          <div className="absolute inset-0 parallax-bg opacity-40"/>
          <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
            <div className="text-center max-w-4xl mx-auto">
              <div className="inline-flex items-center gap-2 glass rounded-full px-6 py-3 mb-8 border border-sapphire/30">
                <Sparkles className="h-5 w-5 text-sapphire"/>
                <span className="text-sm font-medium bg-gradient-to-r from-sapphire-light to-emerald-light bg-clip-text text-transparent">
                  AI Recommendations Ready
                </span>
              </div>
              <h1 className="font-haglos text-3xl sm:text-5xl md:text-7xl font-bold mb-8 bg-gradient-to-r from-sapphire-light to-emerald-light bg-clip-text text-transparent">
                YOUR PERFECT DESTINATIONS
              </h1>
              <p className="text-xl text-muted-foreground leading-relaxed mb-8">
                Based on your preferences, we've found {recommendations.length} destinations that match your travel style perfectly.
              </p>
              <Button onClick={restartQuestionnaire} variant="outline" className="border-sapphire text-sapphire hover:bg-sapphire hover:text-white">
                Take Quiz Again
              </Button>
            </div>
          </div>
        </section>

        {/* Recommendations Grid (Text & Metadata Cards Only — No Destination Images) */}
        <section className="py-20">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {recommendations.map((rec, index) => (<Card key={rec.id} className="overflow-hidden hover:shadow-xl transition-all duration-300 travel-card border-sapphire/20">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between gap-2 mb-5 pb-4 border-b border-border/60">
                      <Badge variant="secondary">
                        #{index + 1} Recommendation
                      </Badge>
                      <Badge className="bg-gradient-to-r from-sapphire to-emerald text-white">
                        {rec.matchScore}% Match
                      </Badge>
                    </div>

                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <h3 className="font-haglos text-xl font-bold cursor-pointer hover:text-sapphire transition-colors" onClick={() => navigate(`/flights?to=${encodeURIComponent(rec.destination.split('(')[0].trim())}`)}>{rec.destination}</h3>
                        <p className="text-sm text-muted-foreground flex items-center gap-1 mt-1">
                          <MapPin className="h-4 w-4"/>
                          {rec.country}, {rec.continent}
                        </p>
                      </div>
                      <div className="text-right">
                        <div className="flex items-center gap-1 mb-1">
                          <Star className="h-4 w-4 fill-yellow-400 text-yellow-400"/>
                          <span className="font-semibold">{rec.rating}</span>
                        </div>
                      </div>
                    </div>

                    <p className="text-sm text-muted-foreground mb-4">{rec.description}</p>

                    <div className="space-y-3 mb-4">
                      <div className="flex items-center justify-between text-sm">
                        <span className="flex items-center gap-1">
                          <DollarSign className="h-4 w-4"/>
                          Estimated Cost:
                        </span>
                        <span className="font-semibold">${rec.estimatedCost}</span>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <span className="flex items-center gap-1">
                          <Calendar className="h-4 w-4"/>
                          Best Time:
                        </span>
                        <span>{rec.bestTime}</span>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <span className="flex items-center gap-1">
                          <Clock className="h-4 w-4"/>
                          Duration:
                        </span>
                        <span>{rec.duration}</span>
                      </div>
                    </div>

                    <div className="space-y-3 mb-4">
                      <div>
                        <p className="text-sm font-medium mb-2">Highlights:</p>
                        <div className="flex flex-wrap gap-1">
                          {(rec.highlights || []).map((highlight, i) => (<Badge key={i} variant="secondary" className="text-xs">
                              {highlight}
                            </Badge>))}
                        </div>
                      </div>
                      
                      <div>
                        <p className="text-sm font-medium mb-2">Perfect for:</p>
                        <div className="flex flex-wrap gap-1">
                          {(rec.tags || []).map((tag, i) => (<Badge key={i} variant="outline" className="text-xs">
                              {tag}
                            </Badge>))}
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <Button className="bg-gradient-to-r from-sapphire to-sapphire-dark hover:opacity-90" onClick={() => saveRecommendation(rec)} variant={savedRecommendationIds.includes(rec.id) ? 'secondary' : 'default'}>
                        <Heart className={`h-4 w-4 mr-1 ${savedRecommendationIds.includes(rec.id) ? 'fill-current' : ''}`}/>
                        {savedRecommendationIds.includes(rec.id) ? 'Saved' : 'Save'}
                      </Button>
                      <Button variant="outline" className="border-emerald text-emerald hover:bg-emerald hover:text-white" onClick={() => {
                    const cleanDest = rec.destination.split('(')[0].trim();
                    navigate(`/flights?to=${encodeURIComponent(cleanDest)}`);
                }}>
                        <Plane className="h-4 w-4 mr-1"/>
                        Explore Ways
                      </Button>
                    </div>
                  </CardContent>
                </Card>))}
            </div>
          </div>
        </section>
      </div>);
    }

    const currentQuestion = questionnaire[currentStep];
    return (<div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="relative py-24 overflow-hidden">
        <div className="absolute inset-0 parallax-bg opacity-40"/>
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center max-w-4xl mx-auto">
            <div className="inline-flex items-center gap-2 glass rounded-full px-6 py-3 mb-8 border border-sapphire/30">
              <Bot className="h-5 w-5 text-sapphire"/>
              <span className="text-sm font-medium bg-gradient-to-r from-sapphire-light to-emerald-light bg-clip-text text-transparent">
                AI-Powered Travel Recommendations
              </span>
            </div>
            <h1 className="font-haglos text-3xl sm:text-5xl md:text-7xl font-bold mb-8 bg-gradient-to-r from-sapphire-light to-emerald-light bg-clip-text text-transparent">
              DISCOVER YOUR PERFECT DESTINATION
            </h1>
            <p className="text-xl text-muted-foreground leading-relaxed mb-12">
              Answer a few questions and let our AI create personalized travel recommendations 
              tailored to your preferences, budget, and travel style.
            </p>
          </div>
        </div>
      </section>

      {/* Questionnaire */}
      <section className="py-20">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-4xl">
          <div className="mb-12">
            <div className="flex items-center justify-between mb-4">
              <span className="text-sm font-medium">Question {currentStep + 1} of {questionnaire.length}</span>
              <span className="text-sm text-muted-foreground">{Math.round(progress)}% Complete</span>
            </div>
            <Progress value={progress} className="h-2"/>
          </div>

          <Card className="border-2 border-sapphire/20">
            <CardHeader>
              <CardTitle className="text-2xl font-haglos text-center">
                {currentQuestion.title}
              </CardTitle>
            </CardHeader>
            <CardContent className="p-8">
              {currentQuestion.type === 'radio' && (<RadioGroup value={answers[currentQuestion.id] || ''} onValueChange={(value) => handleAnswer(currentQuestion.id, value)} className="space-y-4">
                  {currentQuestion.options?.map((option) => (<div key={option.value} className="flex items-center space-x-3 p-4 rounded-lg border hover:bg-muted/50 transition-colors">
                      <RadioGroupItem value={option.value} id={option.value}/>
                      <Label htmlFor={option.value} className="flex-1 cursor-pointer flex items-center gap-3">
                        {option.icon && <span className="text-xl">{option.icon}</span>}
                        <span>{option.label}</span>
                      </Label>
                    </div>))}
                </RadioGroup>)}

              {currentQuestion.type === 'checkbox' && (<div className="space-y-4">
                  {currentQuestion.options?.map((option) => (<div key={option.value} className="flex items-center space-x-3 p-4 rounded-lg border hover:bg-muted/50 transition-colors">
                      <Checkbox id={option.value} checked={(answers[currentQuestion.id] || []).includes(option.value)} onCheckedChange={(checked) => {
                    const current = answers[currentQuestion.id] || [];
                    if (checked) {
                        handleAnswer(currentQuestion.id, [...current, option.value]);
                    }
                    else {
                        handleAnswer(currentQuestion.id, current.filter(v => v !== option.value));
                    }
                }}/>
                      <Label htmlFor={option.value} className="flex-1 cursor-pointer">
                        {option.label}
                      </Label>
                    </div>))}
                </div>)}

              {currentQuestion.type === 'slider' && (<div className="space-y-6">
                  <div className="px-4">
                    <Slider value={answers[currentQuestion.id] || currentQuestion.defaultValue} onValueChange={(value) => handleAnswer(currentQuestion.id, value)} min={currentQuestion.min} max={currentQuestion.max} step={currentQuestion.step} className="w-full"/>
                  </div>
                  <div className="flex justify-between text-sm text-muted-foreground">
                    <span>${currentQuestion.min}</span>
                    <span>
                      ${(answers[currentQuestion.id] || currentQuestion.defaultValue)?.[0]} - 
                      ${(answers[currentQuestion.id] || currentQuestion.defaultValue)?.[1]}
                    </span>
                    <span>${currentQuestion.max}+</span>
                  </div>
                </div>)}

              <div className="flex justify-between mt-8 pt-6 border-t">
                <Button variant="outline" onClick={prevStep} disabled={currentStep === 0}>
                  Previous
                </Button>
                <Button onClick={nextStep} disabled={!answers[currentQuestion.id]} className="bg-gradient-to-r from-sapphire to-emerald hover:opacity-90">
                  {currentStep === questionnaire.length - 1 ? 'Get Recommendations' : 'Next'}
                  <ChevronRight className="h-4 w-4 ml-1"/>
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>
    </div>);
}