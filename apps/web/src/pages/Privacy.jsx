import { Mail, Lock, Eye, Shield, Link as LinkIcon } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
export default function Privacy() {
    const lastUpdated = 'January 1, 2024';
    return (<div className="min-h-screen pt-24 pb-16">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto">
          {/* Header */}
          <div className="mb-12">
            <h1 className="text-4xl md:text-5xl font-bold mb-4 bg-gradient-to-r from-sapphire-light to-emerald-light bg-clip-text text-transparent font-haglos">
              Privacy Policy
            </h1>
            <p className="text-muted-foreground text-lg">
              Your privacy is important to us. This policy explains how we collect, use, and protect your data.
            </p>
            <p className="text-sm text-muted-foreground mt-4">
              Last updated: {lastUpdated}
            </p>
          </div>

          {/* Quick Navigation */}
          <Card className="glass border-sapphire/20 mb-12">
            <CardContent className="p-6">
              <h3 className="font-semibold mb-4">Quick Navigation</h3>
              <div className="grid md:grid-cols-2 gap-3">
                {['What We Collect', 'How We Use It', 'Your Rights', 'Cookies', 'Security', 'Contact'].map((item) => (<a key={item} href={`#${item.toLowerCase()}`} className="text-sapphire hover:text-sapphire-dark transition-colors text-sm">
                    → {item}
                  </a>))}
              </div>
            </CardContent>
          </Card>

          {/* 1. What We Collect */}
          <div id="what-we-collect" className="mb-8">
            <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
              <Eye className="h-6 w-6 text-sapphire"/>
              What Information We Collect
            </h2>
            <div className="space-y-4">
              <Card className="glass border-sapphire/20">
                <CardHeader>
                  <CardTitle className="text-lg">Information You Provide</CardTitle>
                </CardHeader>
                <CardContent className="text-muted-foreground text-sm space-y-2">
                  <p>• Account details (name, email, password)</p>
                  <p>• Payment information (credit card, billing address)</p>
                  <p>• Profile information (preferences, language, interests)</p>
                  <p>• Travel preferences and booking history</p>
                  <p>• Communications with our support team</p>
                </CardContent>
              </Card>

              <Card className="glass border-sapphire/20">
                <CardHeader>
                  <CardTitle className="text-lg">Information We Automatically Collect</CardTitle>
                </CardHeader>
                <CardContent className="text-muted-foreground text-sm space-y-2">
                  <p>• Device information (type, OS, browser)</p>
                  <p>• IP address and location data</p>
                  <p>• Usage patterns and behavior on our platform</p>
                  <p>• Cookies and tracking pixels</p>
                  <p>• Analytics data about your interactions</p>
                </CardContent>
              </Card>

              <Card className="glass border-sapphire/20">
                <CardHeader>
                  <CardTitle className="text-lg">Information From Third Parties</CardTitle>
                </CardHeader>
                <CardContent className="text-muted-foreground text-sm space-y-2">
                  <p>• Payment processors and financial institutions</p>
                  <p>• Social media platforms (if you connect your account)</p>
                  <p>• Travel guides and service providers</p>
                  <p>• Marketing partners and analytics providers</p>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* 2. How We Use Information */}
          <div id="how-we-use-it" className="mb-8">
            <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
              <Shield className="h-6 w-6 text-emerald"/>
              How We Use Your Information
            </h2>
            <Card className="glass border-emerald/20">
              <CardContent className="p-6 space-y-3 text-sm text-muted-foreground">
                <div>
                  <p className="font-semibold text-foreground mb-2">Core Services</p>
                  <p>• Processing bookings and payments</p>
                  <p>• Providing travel recommendations and guides</p>
                  <p>• Customer support and communication</p>
                </div>
                <div>
                  <p className="font-semibold text-foreground mb-2">Improvement</p>
                  <p>• Understanding how you use our platform</p>
                  <p>• Developing new features and services</p>
                  <p>• Improving platform performance</p>
                </div>
                <div>
                  <p className="font-semibold text-foreground mb-2">Marketing</p>
                  <p>• Sending relevant travel offers and updates</p>
                  <p>• Personalizing your experience</p>
                  <p>• Research and analytics</p>
                </div>
                <div>
                  <p className="font-semibold text-foreground mb-2">Legal Compliance</p>
                  <p>• Complying with laws and regulations</p>
                  <p>• Fraud prevention and security</p>
                  <p>• Enforcing our terms of service</p>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* 3. Your Rights */}
          <div id="your-rights" className="mb-8">
            <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
              <Lock className="h-6 w-6 text-sapphire"/>
              Your Rights & Choices
            </h2>
            <Card className="glass border-sapphire/20">
              <CardContent className="p-6 space-y-3 text-sm text-muted-foreground">
                <div>
                  <p className="font-semibold text-foreground mb-2">Access & Portability</p>
                  <p>You have the right to access, download, or port your personal data at any time from your account settings.</p>
                </div>
                <div>
                  <p className="font-semibold text-foreground mb-2">Deletion</p>
                  <p>You can request deletion of your account and associated data. We'll remove it within 30 days, except where required by law.</p>
                </div>
                <div>
                  <p className="font-semibold text-foreground mb-2">Opt-Out</p>
                  <p>You can opt out of marketing emails, push notifications, and personalized ads in your privacy settings.</p>
                </div>
                <div>
                  <p className="font-semibold text-foreground mb-2">Do Not Track</p>
                  <p>If your browser supports Do Not Track, we respect that preference. However, our site may not function optimally.</p>
                </div>
                <div>
                  <p className="font-semibold text-foreground mb-2">GDPR/CCPA Rights</p>
                  <p>If you're in the EU or California, you have additional rights under GDPR and CCPA. See below for contact information.</p>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* 4. Cookies & Tracking */}
          <div id="cookies" className="mb-8">
            <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
              <LinkIcon className="h-6 w-6 text-emerald"/>
              Cookies & Tracking Technologies
            </h2>
            <Card className="glass border-emerald/20">
              <CardContent className="p-6 space-y-4 text-sm text-muted-foreground">
                <div>
                  <p className="font-semibold text-foreground mb-2">Essential Cookies</p>
                  <p>Required for platform functionality (authentication, security, preferences). Cannot be disabled.</p>
                </div>
                <div>
                  <p className="font-semibold text-foreground mb-2">Performance Cookies</p>
                  <p>Help us understand how users interact with our platform. Improve performance and user experience.</p>
                </div>
                <div>
                  <p className="font-semibold text-foreground mb-2">Marketing Cookies</p>
                  <p>Used to show personalized ads and track campaign effectiveness. Can be disabled in cookie settings.</p>
                </div>
                <div>
                  <p className="font-semibold text-foreground mb-2">Third-Party Services</p>
                  <p>We use Google Analytics, Stripe, and other services that may set their own cookies. See their privacy policies.</p>
                </div>
                <p className="pt-2 italic">You can manage cookie preferences in your browser or contact us for more information.</p>
              </CardContent>
            </Card>
          </div>

          {/* 5. Security */}
          <div id="security" className="mb-8">
            <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
              <Lock className="h-6 w-6 text-sapphire"/>
              Data Security & Protection
            </h2>
            <Card className="glass border-sapphire/20">
              <CardContent className="p-6 space-y-3 text-sm text-muted-foreground">
                <p>We use industry-standard security measures to protect your data:</p>
                <ul className="space-y-2 list-disc list-inside">
                  <li>SSL/TLS encryption for all data in transit</li>
                  <li>AES-256 encryption for data at rest</li>
                  <li>Regular security audits and penetration testing</li>
                  <li>Secure data centers with physical access controls</li>
                  <li>Multi-factor authentication available for accounts</li>
                  <li>Employee training on data protection and privacy</li>
                </ul>
                <p className="pt-3">While we take security seriously, no system is 100% secure. We're committed to transparency about security incidents.</p>
              </CardContent>
            </Card>
          </div>

          {/* 6. Data Retention */}
          <div className="mb-8">
            <h2 className="text-2xl font-bold mb-4">Data Retention</h2>
            <Card className="glass border-sapphire/20">
              <CardContent className="p-6 text-sm text-muted-foreground space-y-3">
                <p>• Account data: Retained while your account is active, deleted 90 days after account closure</p>
                <p>• Transaction records: Retained for 7 years for accounting and legal purposes</p>
                <p>• Marketing data: Retained until you opt-out</p>
                <p>• Analytics data: Aggregated and anonymized after 13 months</p>
                <p>• Support communications: Retained for 2 years</p>
              </CardContent>
            </Card>
          </div>

          {/* 7. International Transfers */}
          <div className="mb-8">
            <h2 className="text-2xl font-bold mb-4">International Data Transfers</h2>
            <Card className="glass border-sapphire/20">
              <CardContent className="p-6 text-sm text-muted-foreground">
                <p className="mb-3">We operate globally and your data may be transferred to, stored in, and processed in countries other than your country of residence. These countries may have data protection laws different from your country.</p>
                <p>When we transfer data internationally, we implement appropriate safeguards including Standard Contractual Clauses (SCCs) and adequacy decisions.</p>
              </CardContent>
            </Card>
          </div>

          {/* 8. Children's Privacy */}
          <div className="mb-8">
            <h2 className="text-2xl font-bold mb-4">Children's Privacy</h2>
            <Card className="glass border-sapphire/20">
              <CardContent className="p-6 text-sm text-muted-foreground">
                <p>Our services are not intended for children under 13. We do not knowingly collect data from children. If we discover a child has provided information, we'll delete it promptly. Parents who believe their child has shared information can contact us immediately.</p>
              </CardContent>
            </Card>
          </div>

          {/* 9. Contact & Rights */}
          <div id="contact" className="mb-8">
            <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
              <Mail className="h-6 w-6 text-emerald"/>
              Contact & Exercise Your Rights
            </h2>
            <Card className="glass border-emerald/20">
              <CardContent className="p-6 space-y-4">
                <div>
                  <p className="font-semibold text-foreground mb-2">Data Protection Officer</p>
                  <p className="text-sm text-muted-foreground">privacy@voyagera.ai</p>
                </div>
                <div>
                  <p className="font-semibold text-foreground mb-2">Mailing Address</p>
                  <p className="text-sm text-muted-foreground">
                    Voyagera Privacy Team<br />
                    San Francisco, CA 94105<br />
                    United States
                  </p>
                </div>
                <div>
                  <p className="font-semibold text-foreground mb-2">Response Time</p>
                  <p className="text-sm text-muted-foreground">We respond to all privacy requests within 30 days.</p>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Changes to Policy */}
          <div className="mb-12">
            <h2 className="text-2xl font-bold mb-4">Changes to This Policy</h2>
            <Card className="glass border-sapphire/20">
              <CardContent className="p-6 text-sm text-muted-foreground">
                <p>We may update this policy to reflect changes in our practices or applicable laws. We'll notify you of material changes via email or a prominent notice on our site. Your continued use of Voyagera after changes constitutes acceptance of the updated policy.</p>
              </CardContent>
            </Card>
          </div>

          {/* CTA */}
          <div className="text-center">
            <h3 className="text-2xl font-bold mb-3">Questions About Your Privacy?</h3>
            <p className="text-muted-foreground mb-6">
              Contact our Privacy Team and we'll respond within 24 hours.
            </p>
            <Button className="bg-gradient-to-r from-sapphire to-emerald hover:from-sapphire-dark hover:to-emerald-dark text-white rounded-xl px-8 cursor-pointer">
              Contact Privacy Team
            </Button>
          </div>
        </div>
      </div>
    </div>);
}
