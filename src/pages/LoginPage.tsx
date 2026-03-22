import { useState } from 'react';
import { motion } from 'framer-motion';
import { useApp } from '@/context/AppContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { UtensilsCrossed, Mail, Lock, AlertCircle, Sparkles, Eye, EyeOff } from 'lucide-react';

const LoginPage = () => {
  const { login, registerUser } = useApp();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim().toLowerCase())) {
      setError('Please enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }
    setIsSubmitting(true);
    const result = await login(email, password);
    setIsSubmitting(false);

    if (result === 'pending_approval') {
      setError('Your account is pending admin approval. Please try again later.');
      return;
    }
    if (result === 'rejected') {
      setError('Your account request was rejected by admin. Contact canteen admin for access.');
      return;
    }
    if (result === 'not_found') {
      setError('Account not found. Please register first.');
      return;
    }
    if (result === 'invalid_credentials') {
      setError('Invalid credentials. Please try again.');
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    setIsSubmitting(true);
    const result = await registerUser(name, email, password);
    setIsSubmitting(false);

    if (!result.ok) {
      setError(result.message);
      return;
    }

    setSuccess(result.message);
    setMode('login');
    setPassword('');
  };

  return (
    <div className="min-h-screen flex items-center justify-center gradient-hero p-4 relative overflow-hidden">
      {/* Floating decorative elements */}
      <motion.div
        className="absolute top-20 left-10 text-6xl opacity-20"
        animate={{ y: [-10, 10, -10], rotate: [0, 10, 0] }}
        transition={{ repeat: Infinity, duration: 4 }}
      >🍕</motion.div>
      <motion.div
        className="absolute top-40 right-16 text-5xl opacity-20"
        animate={{ y: [10, -10, 10], rotate: [0, -15, 0] }}
        transition={{ repeat: Infinity, duration: 5 }}
      >🍔</motion.div>
      <motion.div
        className="absolute bottom-32 left-20 text-5xl opacity-20"
        animate={{ y: [-8, 8, -8], rotate: [0, 12, 0] }}
        transition={{ repeat: Infinity, duration: 3.5 }}
      >☕</motion.div>
      <motion.div
        className="absolute bottom-20 right-10 text-6xl opacity-20"
        animate={{ y: [8, -8, 8], rotate: [0, -8, 0] }}
        transition={{ repeat: Infinity, duration: 4.5 }}
      >🍛</motion.div>

      <motion.div
        initial={{ scale: 0.8, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        transition={{ duration: 0.6, type: 'spring', bounce: 0.4 }}
        className="w-full max-w-md relative z-10"
      >
        <Card className="shadow-2xl border-0 backdrop-blur-sm bg-card/95">
          <CardHeader className="text-center pb-2">
            <motion.div
              className="mx-auto mb-4 w-20 h-20 rounded-2xl gradient-primary flex items-center justify-center shadow-lg glow-primary"
              animate={{ rotate: [0, 5, -5, 0] }}
              transition={{ repeat: Infinity, duration: 3 }}
            >
              <UtensilsCrossed className="w-10 h-10 text-primary-foreground" />
            </motion.div>
            <CardTitle className="text-3xl font-display text-gradient">Universal Canteen</CardTitle>
            <p className="text-muted-foreground text-sm mt-1 flex items-center justify-center gap-1">
              <Sparkles className="w-4 h-4 text-accent" /> Sign in with your email
            </p>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 p-1 bg-muted rounded-lg mb-4">
              <button
                type="button"
                className={`rounded-md py-2 text-sm font-semibold transition-colors ${mode === 'login' ? 'bg-background text-foreground shadow-sm' : 'text-muted-foreground'}`}
                onClick={() => {
                  setMode('login');
                  setError('');
                  setSuccess('');
                }}
              >
                Login
              </button>
              <button
                type="button"
                className={`rounded-md py-2 text-sm font-semibold transition-colors ${mode === 'register' ? 'bg-background text-foreground shadow-sm' : 'text-muted-foreground'}`}
                onClick={() => {
                  setMode('register');
                  setError('');
                  setSuccess('');
                }}
              >
                Register
              </button>
            </div>

            <form onSubmit={mode === 'login' ? handleLogin : handleRegister} className="space-y-4">
              {mode === 'register' && (
                <div className="space-y-2">
                  <Label htmlFor="name">Full Name</Label>
                  <Input
                    id="name"
                    type="text"
                    placeholder="Your full name"
                    value={name}
                    onChange={e => setName(e.target.value)}
                  />
                </div>
              )}
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="email"
                    type="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={e => setEmail(e.target.value.toLowerCase())}
                    className="pl-10"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Enter your password"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    className="pl-10 pr-10"
                  />
                  <button
                    type="button"
                    title={showPassword ? 'Hide password' : 'Show password'}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    onClick={() => setShowPassword(v => !v)}
                    className="absolute right-3 top-3 text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>
              {success && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="text-canteen-green text-sm bg-canteen-green/10 p-3 rounded-lg"
                >
                  {success}
                </motion.div>
              )}
              {error && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex items-center gap-2 text-destructive text-sm bg-destructive/10 p-3 rounded-lg"
                >
                  <AlertCircle className="w-4 h-4" />
                  {error}
                </motion.div>
              )}
              <Button type="submit" disabled={isSubmitting} className="w-full gradient-primary text-primary-foreground font-bold text-lg h-12 shadow-lg hover:shadow-xl transition-all glow-primary disabled:opacity-70">
                {isSubmitting ? 'Please wait...' : mode === 'login' ? 'Sign In' : 'Create Account'}
              </Button>
            </form>
            <p className="text-center text-xs text-muted-foreground mt-4">
              {mode === 'login'
                ? 'Use your email and password to login'
                : 'New registrations require admin approval before login'}
            </p>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
};

export default LoginPage;
