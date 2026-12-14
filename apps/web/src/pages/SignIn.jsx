import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Mail, Lock, User, ArrowRight } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { useAuth } from '@/hooks/use-auth';
export default function SignIn() {
    const [showPassword, setShowPassword] = useState(false);
    const [formData, setFormData] = useState({
        email: '',
        password: '',
        rememberMe: false,
        agreeToTerms: false
    });
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');
    const navigate = useNavigate();
    const location = useLocation();
    const { loginWithApi } = useAuth();
    const requestedReturnPath = location.state?.from;
    const returnPath = typeof requestedReturnPath === 'string' && requestedReturnPath.startsWith('/') && !requestedReturnPath.startsWith('//')
        ? requestedReturnPath
        : '/';
    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        if (!formData.agreeToTerms) {
            setError('Please accept the Terms and Conditions before signing in.');
            return;
        }
        setIsLoading(true);
        try {
            await loginWithApi(formData.email, formData.password);
            navigate(returnPath, { replace: true });
        }
        catch (err) {
            setError(err instanceof Error ? err.message : 'Sign in failed');
        }
        finally {
            setIsLoading(false);
        }
    };
    const handleInputChange = (field, value) => {
        setFormData(prev => ({ ...prev, [field]: value }));
    };
    return (<div className="min-h-screen bg-background flex items-center justify-center py-12">
      <div className="container mx-auto px-6 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-12 items-center max-w-6xl mx-auto">
          
          {/* Left Side - Branding */}
          <div className="text-center lg:text-left">
            <div className="mb-8">
              <h1 className="font-haglos text-5xl md:text-6xl font-bold mb-6 bg-gradient-to-r from-sapphire-light to-emerald-light bg-clip-text text-transparent">
                Welcome Back to VOYAGERA
              </h1>
              <p className="text-xl text-muted-foreground leading-relaxed">
                Sign in to access your personalized travel experience, save your favorite destinations, 
                and book amazing adventures with AI-powered recommendations.
              </p>
            </div>
            
            <div className="grid grid-cols-2 gap-6 text-center">
              <div className="glass rounded-xl p-6 border border-sapphire/30">
                <div className="w-12 h-12 rounded-full bg-gradient-to-r from-sapphire to-sapphire-dark flex items-center justify-center mx-auto mb-4">
                  <User className="h-6 w-6 text-white"/>
                </div>
                <h3 className="font-semibold mb-2">Personalized Experience</h3>
                <p className="text-sm text-muted-foreground">Get tailored recommendations based on your preferences</p>
              </div>
              
              <div className="glass rounded-xl p-6 border border-emerald/30">
                <div className="w-12 h-12 rounded-full bg-gradient-to-r from-emerald to-emerald-dark flex items-center justify-center mx-auto mb-4">
                  <Mail className="h-6 w-6 text-white"/>
                </div>
                <h3 className="font-semibold mb-2">Secure Account</h3>
                <p className="text-sm text-muted-foreground">Your data is protected with enterprise-level security</p>
              </div>
            </div>
          </div>

          {/* Right Side - Sign In Form */}
          <div>
            <Card className="border-2 border-sapphire/20">
              <CardHeader className="text-center">
                <CardTitle className="text-2xl font-haglos">Sign In to Your Account</CardTitle>
                <p className="text-muted-foreground">
                  Enter your credentials to access your Voyagera account
                </p>
              </CardHeader>
              
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-6">
                  
                  {error && (<div className="p-4 rounded-lg bg-destructive/10 border border-destructive/20 text-destructive text-sm">
                      {error}
                    </div>)}

                  <div className="space-y-4">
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
                        <Input id="password" type={showPassword ? 'text' : 'password'} placeholder="Enter your password" value={formData.password} onChange={(e) => handleInputChange('password', e.target.value)} className="pl-10 pr-10" required/>
                        <Button type="button" variant="ghost" size="sm" className="absolute right-0 top-0 h-full px-3 hover:bg-transparent" onClick={() => setShowPassword(!showPassword)}>
                          {showPassword ? <EyeOff className="h-4 w-4"/> : <Eye className="h-4 w-4"/>}
                        </Button>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <Checkbox id="remember" checked={formData.rememberMe} onCheckedChange={(checked) => handleInputChange('rememberMe', checked === true)}/>
                      <Label htmlFor="remember" className="text-sm">Remember me</Label>
                    </div>

                    <Link to="/forgot-password" className="text-sm text-sapphire hover:text-sapphire-dark transition-colors">
                      Forgot password?
                    </Link>
                  </div>

                  <div className="flex items-start space-x-2">
                    <Checkbox id="signin-terms" checked={formData.agreeToTerms} onCheckedChange={(checked) => {
            handleInputChange('agreeToTerms', checked === true);
            if (checked === true)
                setError('');
        }} className="mt-0.5" aria-describedby="signin-terms-description"/>
                    <Label htmlFor="signin-terms" id="signin-terms-description" className="text-sm leading-relaxed">
                      I have read and accept the{' '}
                      <Link to="/terms" className="text-sapphire hover:text-sapphire-dark transition-colors">
                        Terms and Conditions
                      </Link>
                      . Acceptance is required to sign in.
                    </Label>
                  </div>

                  <Button type="submit" className="w-full bg-gradient-to-r from-sapphire to-emerald hover:opacity-90 text-lg py-6" disabled={isLoading || !formData.agreeToTerms}>
                    {isLoading ? 'Signing In...' : 'Sign In'}
                    {!isLoading && <ArrowRight className="h-5 w-5 ml-2"/>}
                  </Button>

                  <div className="text-center">
                    <p className="text-sm text-muted-foreground">
                      Don't have an account?{' '}
                      <Link to="/signup" className="text-sapphire hover:text-sapphire-dark font-medium transition-colors">
                        Create one now
                      </Link>
                    </p>
                  </div>

                  {/* Demo Account Info */}
                  <div className="p-4 rounded-lg bg-muted/50 border border-border">
                    <h4 className="font-semibold text-sm mb-2">Demo Account</h4>
                    <p className="text-xs text-muted-foreground">
                      For demo purposes, you can sign in with any email and password combination.
                    </p>
                  </div>
                </form>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>);
}
