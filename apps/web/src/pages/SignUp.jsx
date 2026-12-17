import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Mail, Lock, User, ArrowRight, Check } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { useAuth } from '@/hooks/use-auth';
export default function SignUp() {
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [formData, setFormData] = useState({
        firstName: '',
        lastName: '',
        email: '',
        password: '',
        confirmPassword: '',
        agreeToTerms: false,
        subscribeNewsletter: false
    });
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');
    const navigate = useNavigate();
    const { registerWithApi } = useAuth();
    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        setError('');
        try {
            if (!formData.firstName || !formData.lastName || !formData.email || !formData.password) {
                throw new Error('Please fill in all required fields');
            }
            if (formData.password !== formData.confirmPassword) {
                throw new Error('Passwords do not match');
            }
            if (formData.password.length < 8) {
                throw new Error('Password must be at least 8 characters long');
            }
            if (!formData.agreeToTerms) {
                throw new Error('Please agree to the Terms and Conditions');
            }
            await registerWithApi(`${formData.firstName} ${formData.lastName}`, formData.email, formData.password);
            navigate('/');
        }
        catch (err) {
            setError(err instanceof Error ? err.message : 'Registration failed');
        }
        finally {
            setIsLoading(false);
        }
    };
    const handleInputChange = (field, value) => {
        setFormData(prev => ({ ...prev, [field]: value }));
    };
    const passwordStrength = (password) => {
        if (password.length === 0)
            return { score: 0, label: '' };
        if (password.length < 6)
            return { score: 1, label: 'Weak' };
        if (password.length < 8)
            return { score: 2, label: 'Fair' };
        if (password.length >= 8 && /(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(password))
            return { score: 4, label: 'Strong' };
        return { score: 3, label: 'Good' };
    };
    const strength = passwordStrength(formData.password);
    return (<div className="min-h-screen bg-background flex items-center justify-center py-12">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-12 items-center max-w-6xl mx-auto">
          
          {/* Left Side - Sign Up Form */}
          <div>
            <Card className="border-2 border-emerald/20">
              <CardHeader className="text-center">
                <CardTitle className="text-2xl font-haglos">Create Your Voyagera Account</CardTitle>
                <p className="text-muted-foreground">
                  Join thousands of travelers exploring the world with AI-powered recommendations
                </p>
              </CardHeader>
              
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-6">
                  
                  {error && (<div className="p-4 rounded-lg bg-destructive/10 border border-destructive/20 text-destructive text-sm">
                      {error}
                    </div>)}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="firstName">First Name</Label>
                      <div className="relative">
                        <User className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground"/>
                        <Input id="firstName" type="text" placeholder="First name" value={formData.firstName} onChange={(e) => handleInputChange('firstName', e.target.value)} className="pl-10" required/>
                      </div>
                    </div>

                    <div>
                      <Label htmlFor="lastName">Last Name</Label>
                      <Input id="lastName" type="text" placeholder="Last name" value={formData.lastName} onChange={(e) => handleInputChange('lastName', e.target.value)} required/>
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="email">Email Address</Label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground"/>
                      <Input id="email" type="email" placeholder="Enter your email" value={formData.email} onChange={(e) => handleInputChange('email', e.target.value)} className="pl-10" required/>
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="password">Password</Label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground"/>
                      <Input id="password" type={showPassword ? 'text' : 'password'} placeholder="Create a password" value={formData.password} onChange={(e) => handleInputChange('password', e.target.value)} className="pl-10 pr-10" required/>
                      <Button type="button" variant="ghost" size="sm" className="absolute right-0 top-0 h-full px-3 hover:bg-transparent" onClick={() => setShowPassword(!showPassword)}>
                        {showPassword ? <EyeOff className="h-4 w-4"/> : <Eye className="h-4 w-4"/>}
                      </Button>
                    </div>
                    
                    {/* Password Strength Indicator */}
                    {formData.password && (<div className="mt-2">
                        <div className="flex gap-1 mb-1">
                          {[1, 2, 3, 4].map((level) => (<div key={level} className={`h-1 flex-1 rounded ${level <= strength.score
                    ? strength.score === 1
                        ? 'bg-red-500'
                        : strength.score === 2
                            ? 'bg-yellow-500'
                            : strength.score === 3
                                ? 'bg-blue-500'
                                : 'bg-green-500'
                    : 'bg-muted'}`}/>))}
                        </div>
                        <p className="text-xs text-muted-foreground">
                          Password strength: <span className="font-medium">{strength.label}</span>
                        </p>
                      </div>)}
                  </div>

                  <div>
                    <Label htmlFor="confirmPassword">Confirm Password</Label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground"/>
                      <Input id="confirmPassword" type={showConfirmPassword ? 'text' : 'password'} placeholder="Confirm your password" value={formData.confirmPassword} onChange={(e) => handleInputChange('confirmPassword', e.target.value)} className="pl-10 pr-10" required/>
                      <Button type="button" variant="ghost" size="sm" className="absolute right-0 top-0 h-full px-3 hover:bg-transparent" onClick={() => setShowConfirmPassword(!showConfirmPassword)}>
                        {showConfirmPassword ? <EyeOff className="h-4 w-4"/> : <Eye className="h-4 w-4"/>}
                      </Button>
                    </div>
                    {formData.confirmPassword && formData.password !== formData.confirmPassword && (<p className="text-xs text-destructive mt-1">Passwords do not match</p>)}
                  </div>

                  <div className="space-y-3">
                    <div className="flex items-start space-x-2">
                      <Checkbox id="terms" checked={formData.agreeToTerms} onCheckedChange={(checked) => handleInputChange('agreeToTerms', checked)} className="mt-0.5"/>
                      <Label htmlFor="terms" className="text-sm leading-relaxed">
                        I agree to the{' '}
                        <Link to="/terms" className="text-emerald hover:text-emerald-dark transition-colors">
                          Terms and Conditions
                        </Link>{' '}
                        and{' '}
                        <Link to="/privacy" className="text-emerald hover:text-emerald-dark transition-colors">
                          Privacy Policy
                        </Link>
                      </Label>
                    </div>
                    
                    <div className="flex items-center space-x-2">
                      <Checkbox id="newsletter" checked={formData.subscribeNewsletter} onCheckedChange={(checked) => handleInputChange('subscribeNewsletter', checked)}/>
                      <Label htmlFor="newsletter" className="text-sm">
                        Subscribe to our newsletter for travel tips and exclusive offers
                      </Label>
                    </div>
                  </div>

                  <Button type="submit" className="w-full bg-gradient-to-r from-emerald to-emerald-dark hover:opacity-90 text-lg py-6" disabled={isLoading}>
                    {isLoading ? 'Creating Account...' : 'Create Account'}
                    {!isLoading && <ArrowRight className="h-5 w-5 ml-2"/>}
                  </Button>

                  <div className="text-center">
                    <p className="text-sm text-muted-foreground">
                      Already have an account?{' '}
                      <Link to="/signin" className="text-emerald hover:text-emerald-dark font-medium transition-colors">
                        Sign in here
                      </Link>
                    </p>
                  </div>
                </form>
              </CardContent>
            </Card>
          </div>

          {/* Right Side - Branding */}
          <div className="text-center lg:text-left">
            <div className="mb-8">
              <h1 className="font-haglos text-3xl sm:text-4xl md:text-6xl font-bold mb-6 bg-gradient-to-r from-emerald-light to-sapphire-light bg-clip-text text-transparent">
                Start Your Journey with VOYAGERA
              </h1>
              <p className="text-xl text-muted-foreground leading-relaxed">
                Create your account and unlock a world of personalized travel experiences, 
                AI-powered recommendations, and exclusive access to the best destinations.
              </p>
            </div>
            
            <div className="space-y-4 text-left max-w-md mx-auto lg:mx-0">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-gradient-to-r from-emerald to-emerald-dark flex items-center justify-center">
                  <Check className="h-4 w-4 text-white"/>
                </div>
                <span className="text-muted-foreground">AI-powered travel recommendations</span>
              </div>
              
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-gradient-to-r from-emerald to-emerald-dark flex items-center justify-center">
                  <Check className="h-4 w-4 text-white"/>
                </div>
                <span className="text-muted-foreground">Access to exclusive deals and offers</span>
              </div>
              
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-gradient-to-r from-emerald to-emerald-dark flex items-center justify-center">
                  <Check className="h-4 w-4 text-white"/>
                </div>
                <span className="text-muted-foreground">Save and organize your favorite destinations</span>
              </div>
              
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-gradient-to-r from-emerald to-emerald-dark flex items-center justify-center">
                  <Check className="h-4 w-4 text-white"/>
                </div>
                <span className="text-muted-foreground">Connect with local guides and experts</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>);
}
