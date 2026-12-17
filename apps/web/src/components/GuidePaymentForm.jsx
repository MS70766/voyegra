import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Check, Lock, MapPin, Clock, DollarSign } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { formatPrice } from '@/lib/currency';
export function GuidePaymentForm({ guide, duration = '4 hours', date = '', onSuccess, onCancel }) {
    const [isProcessing, setIsProcessing] = useState(false);
    const [formData, setFormData] = useState({
        firstName: '',
        lastName: '',
        email: '',
        cardNumber: '',
        expiryDate: '',
        cvv: '',
        billingAddress: '',
        billingCity: '',
        billingZip: ''
    });
    const [errors, setErrors] = useState({});
    const calculateTotal = () => {
        const basePrice = guide.price;
        const durationHours = duration.includes('8') ? 8 : duration.includes('2-3') ? 2 : 4;
        return (basePrice * durationHours).toFixed(2);
    };
    const validateForm = () => {
        const newErrors = {};
        if (!formData.firstName.trim())
            newErrors.firstName = 'First name is required';
        if (!formData.lastName.trim())
            newErrors.lastName = 'Last name is required';
        if (!formData.email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/))
            newErrors.email = 'Valid email is required';
        if (!formData.cardNumber.replace(/\s/g, '').match(/^\d{13,19}$/))
            newErrors.cardNumber = 'Valid card number is required';
        if (!formData.expiryDate.match(/^\d{2}\/\d{2}$/))
            newErrors.expiryDate = 'Format should be MM/YY';
        if (!formData.cvv.match(/^\d{3,4}$/))
            newErrors.cvv = 'Valid CVV is required';
        if (!formData.billingAddress.trim())
            newErrors.billingAddress = 'Address is required';
        if (!formData.billingCity.trim())
            newErrors.billingCity = 'City is required';
        if (!formData.billingZip.trim())
            newErrors.billingZip = 'ZIP code is required';
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };
    const handleInputChange = (field, value) => {
        setFormData(prev => ({ ...prev, [field]: value }));
        if (errors[field]) {
            setErrors(prev => ({ ...prev, [field]: '' }));
        }
    };
    const handleCardNumberChange = (value) => {
        const cleaned = value.replace(/\s/g, '');
        const formatted = cleaned.replace(/(\d{4})/g, '$1 ').trim();
        handleInputChange('cardNumber', formatted);
    };
    const handleExpiryChange = (value) => {
        const cleaned = value.replace(/\D/g, '');
        if (cleaned.length >= 2) {
            const formatted = cleaned.slice(0, 2) + '/' + cleaned.slice(2, 4);
            handleInputChange('expiryDate', formatted);
        }
        else {
            handleInputChange('expiryDate', value);
        }
    };
    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!validateForm())
            return;
        setIsProcessing(true);
        // Simulate payment processing
        setTimeout(() => {
            setIsProcessing(false);
            onSuccess?.();
        }, 2000);
    };
    const total = calculateTotal();
    return (<div className="grid lg:grid-cols-3 gap-8">
      {/* Booking Summary */}
      <div className="lg:col-span-1">
        <Card className="sticky top-24 border-emerald/20">
          <CardHeader className="bg-gradient-to-br from-emerald/5 to-emerald/2">
            <CardTitle className="text-lg">Booking Summary</CardTitle>
          </CardHeader>
          <CardContent className="pt-6 space-y-4">
            {/* Guide Info */}
            <div className="flex gap-4 pb-4 border-b border-emerald/20">
              <img src={guide.image} alt={guide.name} className="w-16 h-16 rounded-lg object-cover"/>
              <div className="flex-1">
                <p className="font-semibold text-sm">{guide.name}</p>
                <p className="text-xs text-muted-foreground flex items-center gap-1">
                  <MapPin className="h-3 w-3"/>
                  {guide.location}
                </p>
              </div>
            </div>

            {/* Booking Details */}
            <div className="space-y-3">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Date:</span>
                <span className="font-medium">{date || 'Not selected'}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground flex items-center gap-1">
                  <Clock className="h-4 w-4"/>
                  Duration:
                </span>
                <span className="font-medium">{duration}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground flex items-center gap-1">
                  <DollarSign className="h-4 w-4"/>
                  Rate:
                </span>
                <span className="font-medium">{formatPrice(guide.price, guide.location)}/hour</span>
              </div>
            </div>

            {/* Price Breakdown */}
            <div className="bg-muted/50 rounded-lg p-3 space-y-2 border border-muted">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Subtotal:</span>
                <span>{formatPrice(parseFloat(total), guide.location)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Service Fee:</span>
                <span>{formatPrice(parseFloat(total) * 0.1, guide.location)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Tax:</span>
                <span>{formatPrice(parseFloat(total) * 0.08, guide.location)}</span>
              </div>
              <div className="flex justify-between font-semibold text-base pt-2 border-t border-muted">
                <span>Total:</span>
                <span className="text-emerald">{formatPrice(parseFloat(total) * 1.18, guide.location)}</span>
              </div>
            </div>

            {/* Payment Security */}
            <Alert className="bg-blue-50 dark:bg-blue-950/20 border-blue-200 dark:border-blue-800">
              <Lock className="h-4 w-4 text-blue-600"/>
              <AlertDescription className="text-xs text-blue-700 dark:text-blue-300 ml-2">
                Your payment is secured with industry-standard encryption
              </AlertDescription>
            </Alert>

            {/* Action Buttons */}
            <div className="pt-4 space-y-2">
              <Button className="w-full" disabled={isProcessing} onClick={handleSubmit}>
                {isProcessing ? 'Processing...' : 'Complete Booking'}
              </Button>
              <Button variant="outline" className="w-full" disabled={isProcessing} onClick={onCancel}>
                Cancel
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Payment Form */}
      <div className="lg:col-span-2">
        <Card>
          <CardHeader className="bg-gradient-to-br from-sapphire/5 to-sapphire/2">
            <CardTitle className="flex items-center gap-2">
              <Lock className="h-5 w-5 text-sapphire"/>
              Secure Payment Information
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-6">
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Personal Information */}
              <div>
                <h3 className="font-semibold mb-4">Personal Information</h3>
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="firstName">First Name *</Label>
                    <Input id="firstName" value={formData.firstName} onChange={(e) => handleInputChange('firstName', e.target.value)} className={errors.firstName ? 'border-destructive' : ''}/>
                    {errors.firstName && <p className="text-xs text-destructive mt-1">{errors.firstName}</p>}
                  </div>
                  <div>
                    <Label htmlFor="lastName">Last Name *</Label>
                    <Input id="lastName" value={formData.lastName} onChange={(e) => handleInputChange('lastName', e.target.value)} className={errors.lastName ? 'border-destructive' : ''}/>
                    {errors.lastName && <p className="text-xs text-destructive mt-1">{errors.lastName}</p>}
                  </div>
                </div>
              </div>

              <div>
                <Label htmlFor="email">Email Address *</Label>
                <Input id="email" type="email" value={formData.email} onChange={(e) => handleInputChange('email', e.target.value)} className={errors.email ? 'border-destructive' : ''}/>
                {errors.email && <p className="text-xs text-destructive mt-1">{errors.email}</p>}
              </div>

              {/* Card Information */}
              <div>
                <h3 className="font-semibold mb-4">Card Information</h3>
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="cardNumber">Card Number *</Label>
                    <Input id="cardNumber" placeholder="4532 1234 5678 9010" value={formData.cardNumber} onChange={(e) => handleCardNumberChange(e.target.value)} maxLength={19} className={errors.cardNumber ? 'border-destructive' : ''}/>
                    {errors.cardNumber && <p className="text-xs text-destructive mt-1">{errors.cardNumber}</p>}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="expiryDate">Expiry Date (MM/YY) *</Label>
                      <Input id="expiryDate" placeholder="12/25" value={formData.expiryDate} onChange={(e) => handleExpiryChange(e.target.value)} maxLength={5} className={errors.expiryDate ? 'border-destructive' : ''}/>
                      {errors.expiryDate && <p className="text-xs text-destructive mt-1">{errors.expiryDate}</p>}
                    </div>
                    <div>
                      <Label htmlFor="cvv">CVV *</Label>
                      <Input id="cvv" placeholder="123" value={formData.cvv} onChange={(e) => handleInputChange('cvv', e.target.value.replace(/\D/g, ''))} maxLength={4} className={errors.cvv ? 'border-destructive' : ''}/>
                      {errors.cvv && <p className="text-xs text-destructive mt-1">{errors.cvv}</p>}
                    </div>
                  </div>
                </div>
              </div>

              {/* Billing Address */}
              <div>
                <h3 className="font-semibold mb-4">Billing Address</h3>
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="billingAddress">Street Address *</Label>
                    <Input id="billingAddress" value={formData.billingAddress} onChange={(e) => handleInputChange('billingAddress', e.target.value)} className={errors.billingAddress ? 'border-destructive' : ''}/>
                    {errors.billingAddress && <p className="text-xs text-destructive mt-1">{errors.billingAddress}</p>}
                  </div>

                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="billingCity">City *</Label>
                      <Input id="billingCity" value={formData.billingCity} onChange={(e) => handleInputChange('billingCity', e.target.value)} className={errors.billingCity ? 'border-destructive' : ''}/>
                      {errors.billingCity && <p className="text-xs text-destructive mt-1">{errors.billingCity}</p>}
                    </div>
                    <div>
                      <Label htmlFor="billingZip">ZIP Code *</Label>
                      <Input id="billingZip" value={formData.billingZip} onChange={(e) => handleInputChange('billingZip', e.target.value)} className={errors.billingZip ? 'border-destructive' : ''}/>
                      {errors.billingZip && <p className="text-xs text-destructive mt-1">{errors.billingZip}</p>}
                    </div>
                  </div>
                </div>
              </div>

              {/* Payment Methods Info */}
              <div className="bg-muted/50 rounded-lg p-4 border border-muted">
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm">
                    <Badge variant="outline" className="text-xs">Demo Mode</Badge>
                    <span className="text-muted-foreground">
                      This is a demo payment form. No real charges will be made.
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Test card: 4532 1234 5678 9010 | Any future expiry date | Any 3-digit CVV
                  </p>
                </div>
              </div>

              {/* Terms */}
              <div className="text-xs text-muted-foreground text-center">
                By completing this booking, you agree to our Terms of Service and Privacy Policy
              </div>

              {/* Submit Button */}
              <Button type="submit" className="w-full bg-gradient-to-r from-emerald to-emerald-dark hover:opacity-90 text-white py-6 text-base" disabled={isProcessing}>
                {isProcessing ? (<span className="flex items-center gap-2">
                    <div className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full"/>
                    Processing Payment...
                  </span>) : (<span className="flex items-center gap-2">
                    <Check className="h-4 w-4"/>
                    Complete Payment
                  </span>)}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>);
}
