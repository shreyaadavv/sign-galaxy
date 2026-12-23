import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Starfield } from '../components/ui/Starfield';

export function AuthPage() {
  const { login, signup } = useAuth();
  const navigate = useNavigate();
  const [mode, setMode] = useState<'signup' | 'login'>('signup');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      if (mode === 'signup') {
        await signup(name, email, password);
      } else {
        await login(email, password);
      }
      navigate('/galaxy');
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="relative min-h-screen bg-[#0E1230] text-[#F8F8FA] flex items-center justify-center px-4 py-10">
      <Starfield />

      <div className="relative z-10 w-full max-w-md space-y-5">
        <div className="text-center space-y-2">
          <Link to="/" className="font-display font-extrabold text-2xl text-[#FFDD76]">
            Sign Galaxy
          </Link>
          <p className="text-sm text-[#F8F8FA]/80">
            {mode === 'signup'
              ? 'Create an account to save your Galaxy Map, XP & streak.'
              : 'Welcome back, space explorer!'}
          </p>
        </div>

        <Card>
          <div className="flex gap-2 mb-5">
            <Button
              type="button"
              size="sm"
              variant={mode === 'signup' ? 'visor' : 'panel'}
              className="flex-1"
              onClick={() => setMode('signup')}
            >
              Sign Up
            </Button>
            <Button
              type="button"
              size="sm"
              variant={mode === 'login' ? 'visor' : 'panel'}
              className="flex-1"
              onClick={() => setMode('login')}
            >
              Log In
            </Button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'signup' && (
              <div>
                <label className="block text-xs font-bold text-[#EABCA6] mb-1">
                  Your Name
                </label>
                <input
                  type="text"
                  required
                  minLength={2}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Shrey"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#0E1230] border-2 border-[#2B346F] text-[#F8F8FA] focus:border-[#FFDD76] outline-none"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-[#EABCA6] mb-1">
                Email
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#0E1230] border-2 border-[#2B346F] text-[#F8F8FA] focus:border-[#FFDD76] outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#EABCA6] mb-1">
                Password (8+ characters)
              </label>
              <input
                type="password"
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#0E1230] border-2 border-[#2B346F] text-[#F8F8FA] focus:border-[#FFDD76] outline-none"
              />
            </div>

            {error && (
              <p role="alert" className="text-sm font-bold text-[#FF7A66]">
                {error}
              </p>
            )}

            <Button
              type="submit"
              variant="visor"
              size="lg"
              disabled={submitting}
              className="w-full"
            >
              {submitting
                ? 'Please wait...'
                : mode === 'signup'
                ? 'Create Account & Launch'
                : 'Log In to Galaxy'}
            </Button>
          </form>
        </Card>
      </div>
    </div>
  );
}
