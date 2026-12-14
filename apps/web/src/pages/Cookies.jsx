import { Cookie, Target, Settings, AlertCircle } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { useState } from 'react';
export default function Cookies() {
    const [preferences, setPreferences] = useState({
        essential: true,
        performance: true,
        marketing: false
    });
    const cookieTypes = [
        {
            name: 'Essential Cookies',
            icon: AlertCircle,
            description: 'Required for the platform to function. Includes session tokens, security measures, and authentication.',
            examples: ['__stripe_sid', '__session_id', 'auth_token'],
            required: true,
            retention: '1 year'
        },
        {
            name: 'Performance Cookies',
            icon: Settings,
            description: 'Help us understand how you use Voyagera. Allow us to optimize features and improve your experience.',
            examples: ['_ga', '_gat', '_gid', 'optimizely_id'],
            required: false,
            retention: '13 months'
        },
        {
            name: 'Marketing Cookies',
            icon: Target,
            description: 'Used to show you relevant ads and track campaign effectiveness. Shared with advertising partners.',
            examples: ['fb_pixel', 'ads_conversion_id', 'linkedin_ads'],
            required: false,
            retention: '2 years'
        }
    ];
    return (<div className="min-h-screen pt-24 pb-16">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto">
          {/* Header */}
          <div className="mb-12">
            <h1 className="text-4xl md:text-5xl font-bold mb-4 bg-gradient-to-r from-sapphire-light to-emerald-light bg-clip-text text-transparent font-haglos">
              Cookie Policy
            </h1>
            <p className="text-xl text-muted-foreground mb-8">
              How Voyagera uses cookies to enhance your experience
            </p>
            <div className="h-1 w-20 bg-gradient-to-r from-sapphire to-emerald rounded-full"></div>
          </div>

          {/* What Are Cookies */}
          <div className="mb-12">
            <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
              <Cookie className="h-6 w-6 text-sapphire"/>
              What Are Cookies?
            </h2>
            <Card className="glass border-sapphire/20">
              <CardContent className="p-6 text-muted-foreground space-y-3">
                <p>Cookies are small text files stored on your device when you visit our website. They help us remember your preferences, keep you logged in, and understand how you use Voyagera.</p>
                <p>Cookies can be persistent (remain until deleted or expiration) or session-based (deleted when you close your browser).</p>
                <p className="text-sm italic">This Cookie Policy applies to all visitors to Voyagera. For more details, see our Privacy Policy.</p>
              </CardContent>
            </Card>
          </div>

          {/* Cookie Types */}
          <div className="mb-12">
            <h2 className="text-2xl font-bold mb-6">Types of Cookies We Use</h2>
            <div className="space-y-6">
              {cookieTypes.map((type, index) => {
            const Icon = type.icon;
            return (<Card key={index} className="glass border-sapphire/20">
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <div className="flex items-start gap-3">
                          <Icon className="h-6 w-6 text-sapphire mt-1"/>
                          <div>
                            <CardTitle className="text-lg">{type.name}</CardTitle>
                            <p className="text-sm text-muted-foreground mt-1">{type.description}</p>
                          </div>
                        </div>
                        {type.required ? (<span className="bg-amber-500/20 text-amber-700 dark:text-amber-400 text-xs px-3 py-1 rounded-full font-semibold">Required</span>) : (<span className="bg-emerald-500/20 text-emerald-700 dark:text-emerald-400 text-xs px-3 py-1 rounded-full font-semibold">Optional</span>)}
                      </div>
                    </CardHeader>
                    <CardContent className="text-sm text-muted-foreground space-y-3 pt-0">
                      <div>
                        <p className="font-semibold text-foreground mb-2">Examples:</p>
                        <div className="flex flex-wrap gap-2">
                          {type.examples.map((ex, i) => (<code key={i} className="bg-muted/30 px-2 py-1 rounded text-xs">
                              {ex}
                            </code>))}
                        </div>
                      </div>
                      <p><span className="font-semibold text-foreground">Retention:</span> {type.retention}</p>
                    </CardContent>
                  </Card>);
        })}
            </div>
          </div>

          {/* Cookie Settings */}
          <div className="mb-12">
            <h2 className="text-2xl font-bold mb-6">Manage Your Cookie Preferences</h2>
            <Card className="glass border-sapphire/20">
              <CardContent className="p-6 space-y-4">
                <div className="space-y-4">
                  {[
            { id: 'essential', label: 'Essential Cookies', description: 'Required for basic functionality', disabled: true },
            { id: 'performance', label: 'Performance Cookies', description: 'Help us improve your experience' },
            { id: 'marketing', label: 'Marketing Cookies', description: 'Show you relevant ads' }
        ].map((pref) => (<div key={pref.id} className="flex items-start justify-between p-3 border border-sapphire/20 rounded-lg">
                      <div className="flex-1">
                        <label className="font-semibold text-foreground cursor-pointer flex items-center gap-3">
                          <Checkbox checked={preferences[pref.id]} disabled={pref.disabled} onChange={(checked) => setPreferences({ ...preferences, [pref.id]: checked })}/>
                          {pref.label}
                        </label>
                        <p className="text-sm text-muted-foreground mt-1 ml-8">{pref.description}</p>
                      </div>
                      {pref.disabled && (<span className="text-xs bg-sapphire/20 text-sapphire px-2 py-1 rounded">Required</span>)}
                    </div>))}
                </div>
                <div className="flex gap-3 pt-4 border-t border-sapphire/20">
                  <Button className="bg-gradient-to-r from-sapphire to-emerald hover:from-sapphire-dark hover:to-emerald-dark text-white rounded-xl cursor-pointer">
                    Save Preferences
                  </Button>
                  <Button variant="outline" className="rounded-xl cursor-pointer">
                    Accept All
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Third-Party Cookies */}
          <div className="mb-12">
            <h2 className="text-2xl font-bold mb-4">Third-Party Cookies</h2>
            <Card className="glass border-sapphire/20">
              <CardContent className="p-6 text-sm text-muted-foreground space-y-4">
                <p>We partner with third-party services that may set their own cookies:</p>
                <div className="space-y-3">
                  <div>
                    <p className="font-semibold text-foreground">Google Analytics</p>
                    <p>Helps us understand site traffic and user behavior. Privacy Policy: https://policies.google.com/privacy</p>
                  </div>
                  <div>
                    <p className="font-semibold text-foreground">Stripe</p>
                    <p>Securely processes payments. Privacy Policy: https://stripe.com/privacy</p>
                  </div>
                  <div>
                    <p className="font-semibold text-foreground">Facebook Pixel</p>
                    <p>Tracks conversions for advertising. Privacy Policy: https://www.facebook.com/privacy</p>
                  </div>
                  <div>
                    <p className="font-semibold text-foreground">LinkedIn Insight Tag</p>
                    <p>Tracks B2B marketing metrics. Privacy Policy: https://linkedin.com/legal/privacy-policy</p>
                  </div>
                </div>
                <p className="pt-3">You can opt out of many third-party cookies through your browser settings or at https://optout.aboutads.info</p>
              </CardContent>
            </Card>
          </div>

          {/* Browser Settings */}
          <div className="mb-12">
            <h2 className="text-2xl font-bold mb-4">Browser Cookie Settings</h2>
            <Card className="glass border-sapphire/20">
              <CardContent className="p-6 text-sm text-muted-foreground space-y-3">
                <p className="font-semibold text-foreground">You can manage cookies through your browser:</p>
                <div className="space-y-2">
                  <p><span className="font-semibold">Chrome:</span> Settings → Privacy and security → Cookies and other site data</p>
                  <p><span className="font-semibold">Firefox:</span> Preferences → Privacy & Security → Cookies and Site Data</p>
                  <p><span className="font-semibold">Safari:</span> Preferences → Privacy → Manage Website Data</p>
                  <p><span className="font-semibold">Edge:</span> Settings → Privacy → Clear browsing data</p>
                </div>
                <p className="pt-4 text-xs italic">Note: Disabling cookies may affect the functionality of Voyagera. Some features may not work properly without essential cookies.</p>
              </CardContent>
            </Card>
          </div>

          {/* Do Not Track */}
          <div className="mb-12">
            <h2 className="text-2xl font-bold mb-4">Do Not Track (DNT)</h2>
            <Card className="glass border-sapphire/20">
              <CardContent className="p-6 text-sm text-muted-foreground">
                <p>We respect the Do Not Track (DNT) preference in your browser settings. If DNT is enabled, we limit tracking and marketing cookies. However, essential cookies remain necessary for functionality.</p>
                <p className="pt-3">To enable DNT: Check your browser settings for "Send Do Not Track requests" option and enable it.</p>
              </CardContent>
            </Card>
          </div>

          {/* Cookie Retention */}
          <div className="mb-12">
            <h2 className="text-2xl font-bold mb-4">Cookie Retention & Deletion</h2>
            <Card className="glass border-sapphire/20">
              <CardContent className="p-6 text-sm text-muted-foreground space-y-3">
                <p>Most cookies expire automatically after a set period. You can delete cookies manually through your browser.</p>
                <p><span className="font-semibold">To delete cookies:</span></p>
                <ul className="list-disc list-inside space-y-1 ml-2">
                  <li>Chrome: Settings → Privacy → Clear Browsing Data → Cookies</li>
                  <li>Firefox: Preferences → Privacy → Clear Data → Cookies</li>
                  <li>Safari: Develop menu → Empty Web Storage</li>
                  <li>Edge: Settings → Clear browsing data → Cookies</li>
                </ul>
              </CardContent>
            </Card>
          </div>

          {/* Updates */}
          <div className="mb-12">
            <h2 className="text-2xl font-bold mb-4">Changes to This Policy</h2>
            <Card className="glass border-sapphire/20">
              <CardContent className="p-6 text-sm text-muted-foreground">
                <p>We may update this Cookie Policy to reflect changes in our practices or new technologies. We'll notify you of material changes by updating the date at the top of this policy.</p>
              </CardContent>
            </Card>
          </div>

          {/* Contact */}
          <div className="text-center">
            <h3 className="text-2xl font-bold mb-3">Questions About Cookies?</h3>
            <p className="text-muted-foreground mb-6">
              Contact our support team at privacy@voyagera.ai
            </p>
            <Button className="bg-gradient-to-r from-sapphire to-emerald hover:from-sapphire-dark hover:to-emerald-dark text-white rounded-xl px-8 cursor-pointer">
              Contact Us
            </Button>
          </div>
        </div>
      </div>
    </div>);
}
