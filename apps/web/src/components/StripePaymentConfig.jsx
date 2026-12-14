import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { AlertCircle, Eye, EyeOff, Check } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
export function StripePaymentConfig({ onCredentialsSubmit, isRequired = false }) {
    const [showSecretKey, setShowSecretKey] = useState(false);
    const [credentials, setCredentials] = useState({
        publishableKey: '',
        secretKey: ''
    });
    const [errors, setErrors] = useState({});
    const [isConfigured, setIsConfigured] = useState(false);
    const validateCredentials = () => {
        const newErrors = {};
        if (!credentials.publishableKey.trim()) {
            newErrors.publishableKey = 'Publishable key is required';
        }
        else if (!credentials.publishableKey.startsWith('pk_')) {
            newErrors.publishableKey = 'Must start with pk_ (Stripe publishable key)';
        }
        if (!credentials.secretKey.trim()) {
            newErrors.secretKey = 'Secret key is required';
        }
        else if (!credentials.secretKey.startsWith('sk_')) {
            newErrors.secretKey = 'Must start with sk_ (Stripe secret key)';
        }
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };
    const handleSubmit = (e) => {
        e.preventDefault();
        if (!validateCredentials())
            return;
        onCredentialsSubmit?.(credentials);
        setIsConfigured(true);
    };
    if (isConfigured) {
        return (<Alert className="bg-emerald-50 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-800">
        <Check className="h-4 w-4 text-emerald-600"/>
        <AlertDescription className="text-emerald-700 dark:text-emerald-300 ml-2">
          Stripe credentials configured successfully. Payments are now enabled.
        </AlertDescription>
      </Alert>);
    }
    return (<Card className="border-sapphire/20">
      <CardHeader className="bg-gradient-to-br from-sapphire/5 to-sapphire/2">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <span>Stripe Payment Configuration</span>
            {isRequired && <Badge variant="destructive">Required</Badge>}
          </CardTitle>
        </div>
      </CardHeader>
      <CardContent className="pt-6">
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Info Alert */}
          <Alert className="bg-blue-50 dark:bg-blue-950/20 border-blue-200 dark:border-blue-800">
            <AlertCircle className="h-4 w-4 text-blue-600"/>
            <AlertDescription className="text-blue-700 dark:text-blue-300 ml-2 text-sm">
              Get your Stripe keys from your Stripe Dashboard at{' '}
              <a href="https://dashboard.stripe.com/apikeys" target="_blank" rel="noopener noreferrer" className="underline font-semibold hover:text-blue-900">
                dashboard.stripe.com/apikeys
              </a>
            </AlertDescription>
          </Alert>

          {/* Publishable Key */}
          <div>
            <Label htmlFor="publishable-key" className="font-semibold">
              Publishable Key (pk_live_... or pk_test_...)
            </Label>
            <Input id="publishable-key" type="text" placeholder="pk_live_xxxxxxxxxxxxx" value={credentials.publishableKey} onChange={(e) => {
            setCredentials(prev => ({ ...prev, publishableKey: e.target.value }));
            setErrors(prev => ({ ...prev, publishableKey: '' }));
        }} className={errors.publishableKey ? 'border-destructive' : ''}/>
            {errors.publishableKey && (<p className="text-xs text-destructive mt-1">{errors.publishableKey}</p>)}
            <p className="text-xs text-muted-foreground mt-1">
              Found in your Stripe Dashboard under API Keys
            </p>
          </div>

          {/* Secret Key */}
          <div>
            <Label htmlFor="secret-key" className="font-semibold">
              Secret Key (sk_live_... or sk_test_...)
            </Label>
            <div className="relative">
              <Input id="secret-key" type={showSecretKey ? 'text' : 'password'} placeholder="sk_live_xxxxxxxxxxxxx" value={credentials.secretKey} onChange={(e) => {
            setCredentials(prev => ({ ...prev, secretKey: e.target.value }));
            setErrors(prev => ({ ...prev, secretKey: '' }));
        }} className={errors.secretKey ? 'border-destructive pr-10' : 'pr-10'}/>
              <button type="button" onClick={() => setShowSecretKey(!showSecretKey)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors">
                {showSecretKey ? <EyeOff className="h-4 w-4"/> : <Eye className="h-4 w-4"/>}
              </button>
            </div>
            {errors.secretKey && (<p className="text-xs text-destructive mt-1">{errors.secretKey}</p>)}
            <p className="text-xs text-muted-foreground mt-1">
              Keep this key secure. Never share it publicly.
            </p>
          </div>

          {/* Key Difference Info */}
          <Alert className="bg-muted/50 border-muted">
            <AlertCircle className="h-4 w-4"/>
            <AlertDescription className="ml-2 text-sm space-y-2">
              <p className="font-semibold">Test vs. Live Keys:</p>
              <ul className="list-disc list-inside space-y-1 text-xs text-muted-foreground">
                <li><strong>Test keys</strong> start with <code className="bg-background px-1 rounded">pk_test</code> and <code className="bg-background px-1 rounded">sk_test</code> - Use for development</li>
                <li><strong>Live keys</strong> start with <code className="bg-background px-1 rounded">pk_live</code> and <code className="bg-background px-1 rounded">sk_live</code> - Use in production</li>
              </ul>
            </AlertDescription>
          </Alert>

          {/* Submit Button */}
          <Button type="submit" className="w-full bg-gradient-to-r from-sapphire to-sapphire-dark hover:opacity-90">
            Configure Stripe Payments
          </Button>
        </form>
      </CardContent>
    </Card>);
}
