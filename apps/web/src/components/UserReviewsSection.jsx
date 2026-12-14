import { useEffect, useRef, useState } from 'react';
import { Star, Quote } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
const reviews = [
    {
        id: 1,
        name: 'Sarah Johnson',
        location: 'New York, USA',
        avatar: 'https://images.unsplash.com/photo-1494790108755-2616b612b47c?ixlib=rb-4.0.3&auto=format&fit=crop&w=128&q=80',
        rating: 5,
        review: 'Absolutely incredible experience! The platform made planning my European adventure so seamless. The AI recommendations were spot-on, and I discovered hidden gems I would never have found otherwise.',
        destination: 'European Adventure',
        date: '2 weeks ago'
    },
    {
        id: 2,
        name: 'Michael Chen',
        location: 'San Francisco, USA',
        avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?ixlib=rb-4.0.3&auto=format&fit=crop&w=128&q=80',
        rating: 5,
        review: 'The guide booking feature connected me with an amazing local guide in Tokyo. The cultural insights and authentic experiences made my trip unforgettable. Highly recommend!',
        destination: 'Tokyo, Japan',
        date: '1 month ago'
    },
    {
        id: 3,
        name: 'Emma Williams',
        location: 'London, UK',
        avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?ixlib=rb-4.0.3&auto=format&fit=crop&w=128&q=80',
        rating: 5,
        review: 'From flight bookings to accommodation, everything was handled perfectly. The 24/7 support team was incredibly helpful when I needed to make last-minute changes.',
        destination: 'Bali, Indonesia',
        date: '3 weeks ago'
    },
    {
        id: 4,
        name: 'David Rodriguez',
        location: 'Barcelona, Spain',
        avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?ixlib=rb-4.0.3&auto=format&fit=crop&w=128&q=80',
        rating: 4,
        review: 'Great platform with excellent user experience. The virtual tours helped me choose the perfect destinations. The only minor issue was a small delay in customer response, but overall fantastic!',
        destination: 'Swiss Alps',
        date: '1 week ago'
    },
    {
        id: 5,
        name: 'Lisa Anderson',
        location: 'Melbourne, Australia',
        avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?ixlib=rb-4.0.3&auto=format&fit=crop&w=128&q=80',
        rating: 5,
        review: 'The personalized recommendations based on my travel history were amazing. It felt like having a personal travel advisor who really understands my preferences.',
        destination: 'Morocco Adventure',
        date: '2 months ago'
    },
    {
        id: 6,
        name: 'James Park',
        location: 'Seoul, South Korea',
        avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?ixlib=rb-4.0.3&auto=format&fit=crop&w=128&q=80',
        rating: 5,
        review: 'Outstanding service! The group travel planning tools made organizing our family reunion trip so much easier. Everyone loved the destinations and activities.',
        destination: 'Costa Rica',
        date: '5 days ago'
    }
];
export function UserReviewsSection() {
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
                ? 'text-sunset fill-sunset'
                : 'text-muted-foreground'}`}/>));
    };
    return (<section ref={sectionRef} className="py-24 bg-gradient-to-br from-muted/20 via-background to-muted/20">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold mb-6 bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
            What Our Travelers Say
          </h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Join thousands of satisfied travelers who have discovered their dream destinations with us
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
          {reviews.map((review, index) => {
            const isVisible = visibleReviews.includes(review.id);
            return (<Card key={review.id} data-review-id={review.id} className={`travel-card border-0 bg-gradient-to-br from-card to-muted/50 transition-all duration-700 ${isVisible
                    ? 'opacity-100 translate-y-0'
                    : 'opacity-0 translate-y-12'}`} style={{
                    transitionDelay: isVisible ? `${index * 150}ms` : '0ms'
                }}>
                <CardContent className="p-6 h-full">
                  <div className="space-y-4">
                    {/* Quote Icon */}
                    <div className="text-primary/20">
                      <Quote className="h-8 w-8"/>
                    </div>

                    {/* Review Text */}
                    <p className="text-foreground leading-relaxed">
                      "{review.review}"
                    </p>

                    {/* Rating */}
                    <div className="flex items-center gap-1">
                      {renderStars(review.rating)}
                    </div>

                    {/* User Info */}
                    <div className="flex items-center gap-3 pt-4 border-t border-border/50">
                      <Avatar className="h-12 w-12">
                        <AvatarImage src={review.avatar} alt={review.name}/>
                        <AvatarFallback>
                          {review.name.split(' ').map(n => n[0]).join('')}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1">
                        <div className="font-semibold text-foreground">
                          {review.name}
                        </div>
                        <div className="text-sm text-muted-foreground">
                          {review.location}
                        </div>
                      </div>
                    </div>

                    {/* Trip Info */}
                    <div className="text-sm text-muted-foreground">
                      <div className="font-medium text-primary">
                        {review.destination}
                      </div>
                      <div>{review.date}</div>
                    </div>
                  </div>
                </CardContent>
              </Card>);
        })}
        </div>

        {/* Review Summary */}
        <div className="glass rounded-2xl p-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 text-center">
            <div>
              <div className="flex items-center justify-center gap-1 mb-2">
                {renderStars(5)}
              </div>
              <div className="text-2xl font-bold text-foreground mb-1">4.9/5</div>
              <div className="text-sm text-muted-foreground">Average Rating</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-primary mb-1">12,847</div>
              <div className="text-sm text-muted-foreground">Total Reviews</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-forest mb-1">98%</div>
              <div className="text-sm text-muted-foreground">Satisfaction Rate</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-sunset mb-1">189</div>
              <div className="text-sm text-muted-foreground">Countries Visited</div>
            </div>
          </div>
        </div>
      </div>
    </section>);
}
