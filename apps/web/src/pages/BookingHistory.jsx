import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Calendar, Hotel, Plane, UserRound, Receipt, ShieldCheck, XCircle } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/hooks/use-auth';
import { toast } from '@/hooks/use-toast';
import { coreApi } from '@/lib/apiClient';

export default function BookingHistory() {
    const { isAuthenticated } = useAuth();
    const navigate = useNavigate();
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [cancelingId, setCancelingId] = useState(null);

    const loadLedger = async () => {
        setLoading(true);
        try {
            const urlBookingId = new URLSearchParams(window.location.search).get('bookingId');
            const lastId = urlBookingId || localStorage.getItem('voyegra_last_booking_id');
            if (lastId) {
                await coreApi.post(`/checkout/verify/${lastId}`, {}).catch(() => {});
                localStorage.removeItem('voyegra_last_booking_id');
            }
            const res = await coreApi.get('/checkout/my-bookings');
            setBookings(Array.isArray(res.bookings) ? res.bookings : []);
        } catch (err) {
            toast({
                title: 'Unable to load booking history',
                description: err?.message || 'Please check your connection and try again.',
                variant: 'destructive'
            });
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (!isAuthenticated) {
            navigate('/signin', { replace: true });
            return;
        }
        loadLedger();
    }, [isAuthenticated, navigate]);

    const handleCancelBooking = async (booking) => {
        if (!booking.canCancel || cancelingId) return;
        const confirmed = window.confirm(
            `Cancel "${booking.title}"? Your booking history record will be permanently preserved with status CANCELED.`
        );
        if (!confirmed) return;

        setCancelingId(booking.id);
        try {
            await coreApi.post(`/checkout/cancel/${booking.id}`, {});
            toast({
                title: 'Booking canceled',
                description: `${booking.title} has been marked as CANCELED.`
            });
            await loadLedger();
        } catch (err) {
            toast({
                title: 'Cancellation failed',
                description: err?.message || 'Unable to cancel this booking.',
                variant: 'destructive'
            });
        } finally {
            setCancelingId(null);
        }
    };

    if (!isAuthenticated) return null;

    const getStatusBadgeClass = (status) => {
        if (status === 'CONFIRMED') return 'bg-emerald/15 text-emerald border-emerald/30';
        if (status === 'CANCELED') return 'bg-destructive/15 text-destructive border-destructive/30';
        if (status === 'FAILED') return 'bg-amber-500/15 text-amber-400 border-amber-500/30';
        return 'bg-sapphire/15 text-sapphire border-sapphire/30';
    };

    const getTypeIcon = (bookingType) => {
        if (bookingType === 'HOTEL') return <Hotel className="h-6 w-6 text-sapphire" />;
        if (bookingType === 'FLIGHT') return <Plane className="h-6 w-6 text-emerald" />;
        return <UserRound className="h-6 w-6 text-emerald" />;
    };

    return (
        <div className="min-h-screen bg-background py-24">
            <div className="container mx-auto px-6 lg:px-8">
                <div className="max-w-4xl mx-auto text-center mb-12">
                    <div className="inline-flex items-center gap-2 glass rounded-full px-6 py-3 mb-6 border border-emerald/30">
                        <Receipt className="h-5 w-5 text-emerald" />
                        <span className="text-sm font-medium text-emerald">Immutable PostgreSQL Booking Ledger</span>
                    </div>
                    <h1 className="font-haglos text-5xl md:text-6xl font-bold mb-5 bg-gradient-to-r from-sapphire-light to-emerald-light bg-clip-text text-transparent">
                        BOOKING HISTORY
                    </h1>
                    <p className="text-lg text-muted-foreground">
                        Official audit log of your flights, accommodations, and local guide reservations. Records cannot be altered or deleted; active bookings may be canceled below.
                    </p>
                </div>

                <div className="max-w-4xl mx-auto">
                    {loading ? (
                        <Card>
                            <CardContent className="text-center py-16">
                                <p className="text-muted-foreground">Loading your verified booking records...</p>
                            </CardContent>
                        </Card>
                    ) : bookings.length === 0 ? (
                        <Card>
                            <CardContent className="text-center py-16">
                                <Calendar className="h-14 w-14 text-muted-foreground mx-auto mb-5 opacity-60" />
                                <h2 className="font-haglos text-2xl font-bold mb-3">No bookings yet</h2>
                                <p className="text-muted-foreground mb-7">
                                    Your flight, hotel, and guide reservations will appear here once initiated.
                                </p>
                                <div className="flex flex-wrap justify-center gap-3">
                                    <Button asChild className="bg-gradient-to-r from-sapphire to-emerald">
                                        <Link to="/flights">Compare Flights</Link>
                                    </Button>
                                    <Button asChild variant="outline">
                                        <Link to="/accommodation">Browse Accommodations</Link>
                                    </Button>
                                    <Button asChild variant="outline">
                                        <Link to="/book-guide">Book a Guide</Link>
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>
                    ) : (
                        <div className="space-y-5">
                            {bookings.map((booking) => (
                                <Card key={booking.id} className="border-sapphire/20">
                                    <CardContent className="p-6">
                                        <div className="flex flex-col md:flex-row md:items-start justify-between gap-5">
                                            <div className="flex items-start gap-4">
                                                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-sapphire/20 to-emerald/20 flex items-center justify-center shrink-0">
                                                    {getTypeIcon(booking.bookingType)}
                                                </div>
                                                <div>
                                                    <div className="flex flex-wrap items-center gap-2 mb-2">
                                                        <h2 className="font-haglos text-xl font-bold">{booking.title}</h2>
                                                        <Badge className={getStatusBadgeClass(booking.status)}>
                                                            {booking.status}
                                                        </Badge>
                                                        <Badge variant="outline">{booking.bookingType}</Badge>
                                                    </div>
                                                    <p className="text-sm text-muted-foreground">{booking.subtitle}</p>
                                                    <p className="text-xs text-muted-foreground mt-2 font-mono">
                                                        Booking ID: {booking.id} · Gateway Ref: {booking.gatewayPaymentId}
                                                    </p>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-3 md:flex-col md:items-end shrink-0">
                                                <p className="text-xl font-bold text-emerald">{booking.formattedAmount}</p>
                                                {booking.canCancel ? (
                                                    <Button
                                                        size="sm"
                                                        variant="destructive"
                                                        disabled={cancelingId === booking.id}
                                                        onClick={() => handleCancelBooking(booking)}
                                                    >
                                                        <XCircle className="h-4 w-4 mr-1.5" />
                                                        {cancelingId === booking.id ? 'Canceling...' : 'Cancel Booking'}
                                                    </Button>
                                                ) : (
                                                    <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                                                        <ShieldCheck className="h-3.5 w-3.5" />
                                                        Immutable Record
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                        <div className="mt-5 pt-4 border-t flex items-center justify-between gap-3 text-xs text-muted-foreground">
                                            <span>Audit-protected transaction record</span>
                                            <span>Created {new Date(booking.createdAt).toLocaleString()}</span>
                                        </div>
                                    </CardContent>
                                </Card>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}