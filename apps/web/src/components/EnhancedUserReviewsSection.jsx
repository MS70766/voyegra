import { useEffect, useRef, useState } from 'react';
import { Star, Quote, MapPin, Calendar } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
const reviews = [
    {
        id: 1,
        name: 'Sarah Chen',
        location: 'San Francisco, CA',
        avatar: 'https://images.unsplash.com/photo-1494790108755-2616b612b47c?ixlib=rb-4.0.3&auto=format&fit=crop&w=128&q=80',
        rating: 5,
        review: 'The AI recommendations were absolutely incredible! It suggested hidden gems in Santorini that I never would have discovered on my own. The personalized itinerary was perfect for my travel style.',
        destination: 'Santorini, Greece',
        date: '2 weeks ago',
        verified: true
    },
    {
        id: 2,
        name: 'Michael Rodriguez',
        location: 'Barcelona, Spain',
        avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?ixlib=rb-4.0.3&auto=format&fit=crop&w=128&q=80',
        rating: 5,
        review: 'Exceptional service from start to finish. The local guide booking was seamless, and our guide in Kyoto was incredibly knowledgeable about the cultural heritage sites.',
        destination: 'Kyoto, Japan',
        date: '1 month ago',
        verified: true
    },
    {
        id: 3,
        name: 'Emma Thompson',
        location: 'London, UK',
        avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?ixlib=rb-4.0.3&auto=format&fit=crop&w=128&q=80',
        rating: 5,
        review: 'The platform made planning our family trip so easy. The historical insights feature helped us understand the cultural significance of every place we visited.',
        destination: 'Rome, Italy',
        date: '3 weeks ago',
        verified: true
    },
    {
        id: 4,
        name: 'David Kim',
        location: 'Seoul, South Korea',
        avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?ixlib=rb-4.0.3&auto=format&fit=crop&w=128&q=80',
        rating: 4,
        review: 'Great experience overall! The booking process was smooth and the recommendations were spot-on. The only minor issue was a slight delay in customer support response.',
        destination: 'Patagonia, Chile',
        date: '1 week ago',
        verified: true
    },
    {
        id: 5,
        name: 'Priya Patel',
        location: 'Mumbai, India',
        avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?ixlib=rb-4.0.3&auto=format&fit=crop&w=128&q=80',
        rating: 5,
        review: 'The personalized approach is what sets this platform apart. It learned my preferences and suggested destinations that matched my interests perfectly.',
        destination: 'Iceland Adventure',
        date: '2 months ago',
        verified: true
    },
    {
        id: 6,
        name: 'James Wilson',
        location: 'Toronto, Canada',
        avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?ixlib=rb-4.0.3&auto=format&fit=crop&w=128&q=80',
        rating: 5,
        review: 'Outstanding platform! The virtual tours helped us choose our destination, and the actual trip exceeded all expectations. Highly recommended for anyone seeking authentic travel experiences.',
        destination: 'Bali, Indonesia',
        date: '5 days ago',
        verified: true
    }
];
export function EnhancedUserReviewsSection() {
    const [visibleReviews, setVisibleReviews] = useState([]);
    const sectionRef = useRef(null);
    useEffect(() => {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    const reviewElements = entry.target.querySelectorAll('[data-review-id]');
                    reviewElements.forEach((review, index) => {
                        setTimeout(() => {
                            const reviewId = parseInt(review.getAttribute('data-review-id') || '0');
                            setVisibleReviews((prev) => [...new Set([...prev, reviewId])]);
                        }, index * 150);
                    });
                }
            });
        }, { threshold: 0.1 });
        if (sectionRef.current) {
            observer.observe(sectionRef.current);
        }
        return () => {
            if (sectionRef.current) {
                observer.unobserve(sectionRef.current);
            }
        };
    }, []);
    const renderStars = (rating) => {
        return Array.from({ length: 5 }, (_, i) => (<Star key={i} className={`h-4 w-4 ${i < rating
                ? 'text-amber-400 fill-amber-400'
                : 'text-gray-300 dark:text-gray-600'}`}/>));
    };
    return (<section className="py-24 relative overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-br from-background via-beige/30 to-background"/>
      
      {/* Decorative Elements */}
      <div className="absolute top-40 left-10 w-80 h-80 bg-gradient-to-r from-blue/10 to-sky/10 rounded-full blur-3xl max-w-[90vw] pointer-events-none"/>
      <div className="absolute bottom-40 right-10 w-96 h-96 bg-gradient-to-r from-sky/10 to-navy/10 rounded-full blur-3xl max-w-[90vw] pointer-events-none"/>

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative">
        {/* Header */}
        <div className="text-center mb-20">
          <div className="inline-flex items-center gap-2 bg-gradient-to-r from-blue/10 to-sky/10 rounded-full px-4 py-2 mb-6">
            <Star className="h-4 w-4 text-amber-500 fill-amber-500"/>
            <span className="text-sm font-medium bg-gradient-to-r from-navy to-blue bg-clip-text text-transparent">
              Trusted by Travelers
            </span>
          </div>
          <h2 className="font-heading text-4xl md:text-6xl font-semibold mb-6 text-foreground">
            What Our Travelers Say
          </h2>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto leading-relaxed font-body">
            Join thousands of satisfied explorers who have discovered their dream destinations 
            through our personalized travel platform
          </p>
        </div>

        {/* Reviews Grid */}
        <div ref={sectionRef} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-16">
          {reviews.map((review, index) => {
            const isVisible = visibleReviews.includes(review.id);
            return (<Card key={review.id} data-review-id={review.id} className={`group border-0 glass hover:shadow-2xl hover:-translate-y-1 transition-all duration-700 ${isVisible
                    ? 'opacity-100 translate-y-0'
                    : 'opacity-0 translate-y-12'}`} style={{
                    transitionDelay: isVisible ? `${index * 150}ms` : '0ms'
                }}>
                <CardContent className="p-8 h-full flex flex-col">
                  {/* Quote Icon */}
                  <div className="mb-6">
                    <Quote className="h-8 w-8 text-teal/30"/>
                  </div>

                  {/* Review Text */}
                  <p className="text-foreground leading-relaxed mb-6 flex-1 font-body">
                    "{review.review}"
                  </p>

                  {/* Rating */}
                  <div className="flex items-center gap-1 mb-6">
                    {renderStars(review.rating)}
                    {review.verified && (<span className="ml-2 text-xs bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 px-2 py-1 rounded-full">
                        Verified
                      </span>)}
                  </div>

                  {/* User Info */}
                  <div className="flex items-start gap-4">
                    <Avatar className="h-12 w-12 ring-2 ring-blue/20">
                      <AvatarImage src={review.avatar} alt={review.name}/>
                      <AvatarFallback className="bg-gradient-to-br from-navy to-sky text-white font-semibold">
                        {review.name.split(' ').map(n => n[0]).join('')}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <div className="font-semibold text-foreground font-heading">
                        {review.name}
                      </div>
                      <div className="text-sm text-muted-foreground font-body">
                        {review.location}
                      </div>
                      <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
                        <div className="flex items-center gap-1">
                          <MapPin className="h-3 w-3"/>
                          <span>{review.destination}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Calendar className="h-3 w-3"/>
                          <span>{review.date}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>);
        })}
        </div>

        {/* Trust Indicators */}
        <div className="glass rounded-3xl p-8 md:p-12 border-0 shadow-2xl">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 text-center">
            <div>
              <div className="flex items-center justify-center gap-1 mb-3">
                {renderStars(5)}
              </div>
              <div className="font-heading text-3xl font-bold text-foreground mb-2">4.9/5</div>
              <div className="text-sm text-muted-foreground font-body">Average Rating</div>
            </div>
            <div>
              <div className="font-heading text-3xl font-bold bg-gradient-to-r from-navy to-sky bg-clip-text text-transparent mb-2">
                15,847
              </div>
              <div className="text-sm text-muted-foreground font-body">Total Reviews</div>
            </div>
            <div>
              <div className="font-heading text-3xl font-bold bg-gradient-to-r from-blue to-navy bg-clip-text text-transparent mb-2">
                98%
              </div>
              <div className="text-sm text-muted-foreground font-body">Satisfaction Rate</div>
            </div>
            <div>
              <div className="font-heading text-3xl font-bold bg-gradient-to-r from-sky to-blue bg-clip-text text-transparent mb-2">
                24/7
              </div>
              <div className="text-sm text-muted-foreground font-body">Support Available</div>
            </div>
          </div>
        </div>
      </div>
    </section>);
}
