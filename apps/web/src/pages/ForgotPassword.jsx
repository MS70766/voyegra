import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, ArrowLeft, CheckCircle, KeyRound } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { coreApi } from '@/lib/apiClient';

export default function ForgotPassword() {
    const [email, setEmail] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');
    const [successMessage, setSuccessMessage] = useState('');
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSuccessMessage('');

        if (newPassword.length < 6) {
            setError('New password must be at least 6 characters long.');
            return;
        }
        if (newPassword !== confirmPassword) {
            setError('Passwords do not match.');
            return;
        }

        setIsLoading(true);
        try {
            const res = await coreApi.post('/auth/forgot-password', {
                email: email.trim(),
                newPassword
            });
            setSuccessMessage(res.message || 'Password reset successfully.');
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Unable to reset password.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-background flex items-center justify-center pt-28 pb-16">
            <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-md">
                <Link to="/signin" className="inline-flex items-center gap-2 text-sapphire hover:text-sapphire-dark mb-6 text-sm">
                    <ArrowLeft className="h-4 w-4" />
                    Back to Sign In
                </Link>

                <Card className="border-2 border-sapphire/20">
                    <CardHeader className="text-center">
                        <div className="w-12 h-12 rounded-full bg-gradient-to-r from-sapphire to-emerald flex items-center justify-center mx-auto mb-3">
                            <KeyRound className="h-6 w-6 text-white" />
                        </div>
                        <CardTitle className="text-2xl font-haglos">Reset Your Password</CardTitle>
                        <p className="text-sm text-muted-foreground">
                            Enter your registered Voyegra email and choose a new password.
                        </p>
                    </CardHeader>

                    <CardContent>
                        {successMessage ? (
                            <div className="text-center space-y-5 py-4">
                                <CheckCircle className="h-12 w-12 text-emerald mx-auto" />
                                <p className="text-sm text-foreground font-medium">{successMessage}</p>
                                <Button
                                    className="w-full bg-gradient-to-r from-sapphire to-emerald"
                                    onClick={() => navigate('/signin')}
                                >
                                    Continue to Sign In
                                </Button>
                            </div>
                        ) : (
                            <form onSubmit={handleSubmit} className="space-y-4">
                                {error && (
                                    <div className="p-3 rounded-lg bg-destructive/10 border border-destructive/20 text-destructive text-sm">
                                        {error}
                                    </div>
                                )}

                                <div>
                                    <Label htmlFor="reset-email">Registered Email</Label>
                                    <div className="relative mt-1">
                                        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                        <Input
                                            id="reset-email"
                                            type="email"
                                            placeholder="you@example.com"
                                            value={email}
                                            onChange={(e) => setEmail(e.target.value)}
                                            className="pl-10"
                                            required
                                        />
                                    </div>
                                </div>

                                <div>
                                    <Label htmlFor="new-password">New Password</Label>
                                    <div className="relative mt-1">
                                        <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                        <Input
                                            id="new-password"
                                            type="password"
                                            placeholder="At least 6 characters"
                                            value={newPassword}
                                            onChange={(e) => setNewPassword(e.target.value)}
                                            className="pl-10"
                                            required
                                        />
                                    </div>
                                </div>

                                <div>
                                    <Label htmlFor="confirm-password">Confirm New Password</Label>
                                    <div className="relative mt-1">
                                        <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                        <Input
                                            id="confirm-password"
                                            type="password"
                                            placeholder="Re-enter new password"
                                            value={confirmPassword}
                                            onChange={(e) => setConfirmPassword(e.target.value)}
                                            className="pl-10"
                                            required
                                        />
                                    </div>
                                </div>

                                <Button
                                    type="submit"
                                    className="w-full bg-gradient-to-r from-sapphire to-emerald hover:opacity-90 py-5"
                                    disabled={isLoading}
                                >
                                    {isLoading ? 'Updating Password...' : 'Reset Password'}
                                </Button>
                            </form>
                        )}
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}