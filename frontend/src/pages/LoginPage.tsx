import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Mail, Lock, User, ArrowRight } from 'lucide-react';
import { authService } from '../services/authService';
import { useAuthStore } from '../store/useAuthStore';
import toast from 'react-hot-toast';

export function LoginPage() {
  const [isRegister, setIsRegister] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { login } = useAuthStore();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (isRegister) {
        const res = await authService.register(email, username, password, displayName);
        login(res.user, res.access_token);
        toast.success('Account created');
      } else {
        const res = await authService.login(email, password);
        login(res.user, res.access_token);
        toast.success('Welcome back');
      }
      navigate('/');
    } catch (err: any) {
      const message = err.response?.data?.detail || 'Something went wrong';
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[70vh] flex items-center justify-center">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md"
      >
        <div className="text-center mb-8">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-kiro-accent to-kiro-pink flex items-center justify-center mx-auto mb-4">
            <span className="text-white font-display font-bold text-xl">K</span>
          </div>
          <h1 className="text-2xl font-display font-bold">
            {isRegister ? 'Create your account' : 'Welcome back'}
          </h1>
          <p className="text-sm text-kiro-muted mt-1">
            {isRegister
              ? 'Start tracking your anime journey'
              : 'Sign in to continue where you left off'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="glass-panel rounded-2xl p-6 space-y-4">
          {isRegister && (
            <>
              <div>
                <label className="text-xs text-kiro-muted block mb-1.5">Username</label>
                <div className="flex items-center gap-2 px-3 py-2.5 bg-kiro-card border border-kiro-border rounded-xl focus-within:border-kiro-accent transition-colors">
                  <User size={16} className="text-kiro-muted" />
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="your_username"
                    className="flex-1 bg-transparent text-sm outline-none"
                    required
                  />
                </div>
              </div>
              <div>
                <label className="text-xs text-kiro-muted block mb-1.5">Display Name</label>
                <div className="flex items-center gap-2 px-3 py-2.5 bg-kiro-card border border-kiro-border rounded-xl focus-within:border-kiro-accent transition-colors">
                  <User size={16} className="text-kiro-muted" />
                  <input
                    type="text"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder="How should we call you?"
                    className="flex-1 bg-transparent text-sm outline-none"
                  />
                </div>
              </div>
            </>
          )}

          <div>
            <label className="text-xs text-kiro-muted block mb-1.5">Email</label>
            <div className="flex items-center gap-2 px-3 py-2.5 bg-kiro-card border border-kiro-border rounded-xl focus-within:border-kiro-accent transition-colors">
              <Mail size={16} className="text-kiro-muted" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="flex-1 bg-transparent text-sm outline-none"
                required
              />
            </div>
          </div>

          <div>
            <label className="text-xs text-kiro-muted block mb-1.5">Password</label>
            <div className="flex items-center gap-2 px-3 py-2.5 bg-kiro-card border border-kiro-border rounded-xl focus-within:border-kiro-accent transition-colors">
              <Lock size={16} className="text-kiro-muted" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 8 characters"
                className="flex-1 bg-transparent text-sm outline-none"
                required
                minLength={8}
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 py-3 bg-kiro-accent hover:bg-kiro-accent/80 rounded-xl font-medium text-sm transition-colors disabled:opacity-50"
          >
            {loading ? (
              'Loading...'
            ) : (
              <>
                {isRegister ? 'Create Account' : 'Sign In'}
                <ArrowRight size={16} />
              </>
            )}
          </button>
        </form>

        <p className="text-center text-sm text-kiro-muted mt-6">
          {isRegister ? 'Already have an account?' : "Don't have an account?"}{' '}
          <button
            onClick={() => setIsRegister(!isRegister)}
            className="text-kiro-accent hover:text-kiro-accent-light transition-colors"
          >
            {isRegister ? 'Sign in' : 'Create one'}
          </button>
        </p>
      </motion.div>
    </div>
  );
}
