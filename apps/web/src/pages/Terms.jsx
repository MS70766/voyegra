import { AlertTriangle, BookOpen, DollarSign, Shield, Clock, Mail } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
export default function Terms() {
    const lastUpdated = 'January 1, 2024';
    return (<div className="min-h-screen pt-24 pb-16">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto">
          {/* Header */}
          <div className="mb-12">
            <h1 className="text-4xl md:text-5xl font-bold mb-4 bg-gradient-to-r from-sapphire-light to-emerald-light bg-clip-text text-transparent font-haglos">
              Terms of Service
            </h1>
            <p className="text-muted-foreground text-lg">
              Please read these terms carefully before using Voyagera.
            </p>
            <p className="text-sm text-muted-foreground mt-4">
              Last updated: {lastUpdated}
            </p>
          </div>

          {/* Agreement */}
          <Card className="glass border-amber-500/20 bg-amber-500/5 mb-8">
            <CardContent className="p-6 flex gap-4">
              <AlertTriangle className="h-6 w-6 text-amber-600 flex-shrink-0 mt-0.5"/>
              <div className="text-sm text-amber-900 dark:text-amber-100">
                <p className="font-semibold mb-2">Important Agreement</p>
                <p>By accessing or using Voyagera, you agree to be bound by these Terms of Service. If you disagree with any terms, do not use our platform.</p>
              </div>
            </CardContent>
          </Card>

          {/* 1. Acceptance of Terms */}
          <div className="mb-8">
            <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
              <BookOpen className="h-6 w-6 text-sapphire"/>
              1. Acceptance of Terms
            </h2>
            <Card className="glass border-sapphire/20">
              <CardContent className="p-6 text-sm text-muted-foreground space-y-3">
                <p>By using Voyagera, you accept these Terms of Service and our Privacy Policy in their entirety. These terms apply to all users, whether you're a casual browser or an active traveler making bookings.</p>
                <p>We may update these terms at any time. Your continued use of the platform constitutes acceptance of updated terms. We recommend reviewing these terms periodically.</p>
              </CardContent>
            </Card>
          </div>

          {/* 2. User Responsibilities */}
          <div className="mb-8">
            <h2 className="text-2xl font-bold mb-4">2. User Responsibilities</h2>
            <Card className="glass border-sapphire/20">
              <CardContent className="p-6 text-sm text-muted-foreground space-y-3">
                <p className="font-semibold text-foreground">You are responsible for:</p>
                <ul className="space-y-2 list-disc list-inside">
                  <li>Maintaining the confidentiality of your account credentials</li>
                  <li>All activities that occur through your account</li>
                  <li>Providing accurate and complete information</li>
                  <li>Complying with all applicable laws and regulations</li>
                  <li>Using the platform lawfully and ethically</li>
                  <li>Respecting the rights of other users and service providers</li>
                </ul>
              </CardContent>
            </Card>
          </div>

          {/* 3. Booking & Cancellation */}
          <div className="mb-8">
            <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
              <Clock className="h-6 w-6 text-emerald"/>
              3. Booking & Cancellation Policies
            </h2>
            <div className="space-y-4">
              <Card className="glass border-emerald/20">
                <CardHeader>
                  <CardTitle className="text-lg">Booking Confirmation</CardTitle>
                </CardHeader>
                <CardContent className="text-sm text-muted-foreground">
                  <p>All bookings are subject to availability and confirmation. You'll receive a confirmation email within 24 hours. Voyagera is not responsible for bookings not confirmed by the guide.</p>
                </CardContent>
              </Card>

              <Card className="glass border-emerald/20">
                <CardHeader>
                  <CardTitle className="text-lg">Cancellation Policy</CardTitle>
                </CardHeader>
                <CardContent className="text-sm text-muted-foreground space-y-2">
                  <p><span className="font-semibold text-foreground">30+ days before tour:</span> Full refund</p>
                  <p><span className="font-semibold text-foreground">15-29 days before tour:</span> 50% refund</p>
                  <p><span className="font-semibold text-foreground">Less than 15 days:</span> Non-refundable</p>
                  <p className="pt-2">Cancellations must be requested through your account or by contacting support.</p>
                </CardContent>
              </Card>

              <Card className="glass border-emerald/20">
                <CardHeader>
                  <CardTitle className="text-lg">Tour Cancellation by Voyagera</CardTitle>
                </CardHeader>
                <CardContent className="text-sm text-muted-foreground">
                  <p>If Voyagera cancels a tour (due to guide emergency, safety concerns, etc.), you'll receive a full refund or opportunity to reschedule at no additional cost.</p>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* 4. Payment Terms */}
          <div className="mb-8">
            <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
              <DollarSign className="h-6 w-6 text-sapphire"/>
              4. Payment Terms
            </h2>
            <Card className="glass border-sapphire/20">
              <CardContent className="p-6 text-sm text-muted-foreground space-y-3">
                <div>
                  <p className="font-semibold text-foreground mb-2">Payment Methods</p>
                  <p>We accept all major credit cards, debit cards, and PayPal. All payments are processed securely using PCI-compliant systems.</p>
                </div>
                <div>
                  <p className="font-semibold text-foreground mb-2">Pricing</p>
                  <p>Prices are displayed in your selected currency and include all applicable taxes and fees unless otherwise stated. Prices are subject to change without notice.</p>
                </div>
                <div>
                  <p className="font-semibold text-foreground mb-2">Refunds</p>
                  <p>Refunds are processed to your original payment method within 5-7 business days. Your bank may take additional time to credit your account.</p>
                </div>
                <div>
                  <p className="font-semibold text-foreground mb-2">Disputed Charges</p>
                  <p>Contact our support team immediately if you have questions about charges. We'll investigate within 10 business days.</p>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* 5. Intellectual Property */}
          <div className="mb-8">
            <h2 className="text-2xl font-bold mb-4">5. Intellectual Property Rights</h2>
            <Card className="glass border-sapphire/20">
              <CardContent className="p-6 text-sm text-muted-foreground space-y-3">
                <p>All content on Voyagera (text, images, videos, design, code) is owned by Voyagera or its content providers and protected by copyright law.</p>
                <p><span className="font-semibold text-foreground">You may:</span> View and print content for personal use</p>
                <p><span className="font-semibold text-foreground">You may NOT:</span> Reproduce, distribute, or commercialize content without permission</p>
                <p>User-generated content (reviews, photos) remains your property, but you grant Voyagera a worldwide license to use it.</p>
              </CardContent>
            </Card>
          </div>

          {/* 6. Limitation of Liability */}
          <div className="mb-8">
            <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
              <Shield className="h-6 w-6 text-emerald"/>
              6. Limitation of Liability
            </h2>
            <Card className="glass border-emerald/20">
              <CardContent className="p-6 text-sm text-muted-foreground space-y-3">
                <p><span className="font-semibold text-foreground">Voyagera is provided "as is"</span> without warranties of any kind, express or implied.</p>
                <p><span className="font-semibold text-foreground">We are not liable for:</span></p>
                <ul className="space-y-1 list-disc list-inside ml-2">
                  <li>Issues caused by third parties or service providers</li>
                  <li>Loss of data or account access</li>
                  <li>Indirect, incidental, or consequential damages</li>
                  <li>Delays or inability to provide services</li>
                </ul>
                <p className="pt-3">Our total liability is limited to the amount you paid for the service.</p>
              </CardContent>
            </Card>
          </div>

          {/* 7. Dispute Resolution */}
          <div className="mb-8">
            <h2 className="text-2xl font-bold mb-4">7. Dispute Resolution</h2>
            <Card className="glass border-sapphire/20">
              <CardContent className="p-6 text-sm text-muted-foreground space-y-3">
                <p className="font-semibold text-foreground">In case of disputes:</p>
                <p><span className="font-semibold">1. Contact Support:</span> Email support@voyagera.ai with details</p>
                <p><span className="font-semibold">2. Resolution Period:</span> We'll respond within 30 days</p>
                <p><span className="font-semibold">3. Mediation:</span> If unresolved, disputes may go to mediation</p>
                <p><span className="font-semibold">4. Arbitration:</span> Most disputes are resolved through binding arbitration</p>
                <p className="pt-2">Disputes are governed by California law and must be filed in arbitration.</p>
              </CardContent>
            </Card>
          </div>

          {/* 8. User Conduct */}
          <div className="mb-8">
            <h2 className="text-2xl font-bold mb-4">8. User Conduct & Prohibited Activities</h2>
            <Card className="glass border-sapphire/20">
              <CardContent className="p-6 text-sm text-muted-foreground space-y-3">
                <p>You agree not to:</p>
                <ul className="space-y-1 list-disc list-inside ml-2">
                  <li>Violate any laws or regulations</li>
                  <li>Harass, threaten, or abuse other users or guides</li>
                  <li>Post false, misleading, or offensive content</li>
                  <li>Attempt to hack or gain unauthorized access</li>
                  <li>Collect data or use bots without permission</li>
                  <li>Resell services or bookings</li>
                  <li>Bypass payment or booking processes</li>
                </ul>
                <p className="pt-3">Violation of these terms may result in account suspension or termination.</p>
              </CardContent>
            </Card>
          </div>

          {/* 9. Service Modifications */}
          <div className="mb-8">
            <h2 className="text-2xl font-bold mb-4">9. Service Modifications & Availability</h2>
            <Card className="glass border-sapphire/20">
              <CardContent className="p-6 text-sm text-muted-foreground">
                <p>Voyagera reserves the right to modify, suspend, or discontinue services at any time with or without notice. We'll make reasonable efforts to provide advance notice of major changes.</p>
              </CardContent>
            </Card>
          </div>

          {/* 10. Governing Law */}
          <div className="mb-12">
            <h2 className="text-2xl font-bold mb-4">10. Governing Law & Jurisdiction</h2>
            <Card className="glass border-sapphire/20">
              <CardContent className="p-6 text-sm text-muted-foreground">
                <p>These Terms of Service are governed by and construed in accordance with the laws of California, United States, without regard to conflicts of law principles.</p>
              </CardContent>
            </Card>
          </div>

          {/* Contact */}
          <div className="text-center">
            <h3 className="text-2xl font-bold mb-3 flex items-center justify-center gap-2">
              <Mail className="h-6 w-6 text-sapphire"/>
              Questions About These Terms?
            </h3>
            <p className="text-muted-foreground mb-6">
              Contact our Legal Team at legal@voyagera.ai
            </p>
            <Button className="bg-gradient-to-r from-sapphire to-emerald hover:from-sapphire-dark hover:to-emerald-dark text-white rounded-xl px-8 cursor-pointer">
              Contact Legal Team
            </Button>
          </div>
        </div>
      </div>
    </div>);
}
