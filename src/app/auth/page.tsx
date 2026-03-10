'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Eye, EyeOff, UtensilsCrossed, ChefHat, User } from 'lucide-react';
import { authApi } from '@/lib/api';
import { useAuthStore } from '@/store/authStore';
import toast from 'react-hot-toast';
import Link from 'next/link';

// ── Welcome splash shown after login ─────────────────────────
function WelcomeSplash({ role, name, onDone }: { role: 'ADMIN' | 'CUSTOMER'; name: string; onDone: () => void }) {
  const [phase, setPhase] = useState<'enter' | 'hold' | 'exit'>('enter');

  useEffect(() => {
    const t1 = setTimeout(() => setPhase('hold'), 100);
    const t2 = setTimeout(() => setPhase('exit'), 2800);
    const t3 = setTimeout(() => onDone(), 3400);
    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); };
  }, [onDone]);

  const isAdmin = role === 'ADMIN';

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 9999,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: isAdmin
        ? 'linear-gradient(135deg, #1a0f04 0%, #2e1c0f 50%, #1a0f04 100%)'
        : 'linear-gradient(135deg, #0f1a2e 0%, #0f2e1a 50%, #0f1a2e 100%)',
      transition: 'opacity 0.6s ease',
      opacity: phase === 'exit' ? 0 : 1,
    }}>
      {/* Animated radial glow behind icon */}
      <div style={{
        position: 'absolute',
        width: 500, height: 500,
        borderRadius: '50%',
        background: isAdmin
          ? 'radial-gradient(circle, rgba(212,169,67,0.18) 0%, transparent 70%)'
          : 'radial-gradient(circle, rgba(67,169,212,0.15) 0%, transparent 70%)',
        transition: 'transform 1.5s ease, opacity 1.5s ease',
        transform: phase === 'enter' ? 'scale(0.3)' : phase === 'hold' ? 'scale(1)' : 'scale(1.4)',
        opacity: phase === 'enter' ? 0 : phase === 'hold' ? 1 : 0,
      }} />

      {/* Orbiting ring */}
      <div style={{
        position: 'absolute',
        width: 200, height: 200,
        borderRadius: '50%',
        border: `1.5px solid ${isAdmin ? 'rgba(212,169,67,0.25)' : 'rgba(67,169,212,0.2)'}`,
        transition: 'transform 2s ease, opacity 1s ease',
        transform: phase === 'enter' ? 'scale(0) rotate(-90deg)' : 'scale(1) rotate(0deg)',
        opacity: phase === 'exit' ? 0 : 1,
      }} />
      <div style={{
        position: 'absolute',
        width: 260, height: 260,
        borderRadius: '50%',
        border: `1px solid ${isAdmin ? 'rgba(212,169,67,0.1)' : 'rgba(67,169,212,0.1)'}`,
        transition: 'transform 2.2s ease, opacity 1s ease',
        transform: phase === 'enter' ? 'scale(0) rotate(90deg)' : 'scale(1) rotate(0deg)',
        opacity: phase === 'exit' ? 0 : 1,
      }} />

      {/* Content */}
      <div style={{
        display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 20,
        position: 'relative', zIndex: 1,
        transition: 'transform 0.8s cubic-bezier(.16,1,.3,1), opacity 0.8s ease',
        transform: phase === 'enter' ? 'translateY(32px)' : phase === 'hold' ? 'translateY(0)' : 'translateY(-24px)',
        opacity: phase === 'enter' ? 0 : phase === 'hold' ? 1 : 0,
      }}>
        {/* Icon */}
        <div style={{
          width: 96, height: 96,
          borderRadius: 28,
          background: isAdmin
            ? 'linear-gradient(135deg, #d4a943, #b8871a)'
            : 'linear-gradient(135deg, #43a8d4, #1a78b8)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          boxShadow: isAdmin
            ? '0 0 60px rgba(212,169,67,0.5), 0 8px 32px rgba(0,0,0,0.4)'
            : '0 0 60px rgba(67,169,212,0.5), 0 8px 32px rgba(0,0,0,0.4)',
        }}>
          {isAdmin
            ? <ChefHat size={48} color="white" />
            : <User size={48} color="white" />}
        </div>

        {/* Label */}
        <div style={{ textAlign: 'center' }}>
          <p style={{
            fontFamily: "'DM Mono', monospace",
            fontSize: 11, letterSpacing: '0.2em', textTransform: 'uppercase',
            color: isAdmin ? 'rgba(212,169,67,0.7)' : 'rgba(67,169,212,0.7)',
            marginBottom: 8,
          }}>
            {isAdmin ? 'Kitchen Admin' : 'Welcome Back'}
          </p>
          <h1 style={{
            fontFamily: "'Playfair Display', serif",
            fontSize: 'clamp(28px,5vw,48px)',
            fontWeight: 800,
            color: '#fff',
            lineHeight: 1.1,
          }}>
            {isAdmin ? `Ready to cook,` : `Good to see you,`}
          </h1>
          <h1 style={{
            fontFamily: "'Playfair Display', serif",
            fontSize: 'clamp(28px,5vw,48px)',
            fontWeight: 800,
            lineHeight: 1.1,
            background: isAdmin
              ? 'linear-gradient(135deg, #e8c96a, #d4a943)'
              : 'linear-gradient(135deg, #6ac8e8, #43a8d4)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text',
          }}>
            {name.split(' ')[0]}
          </h1>
        </div>

        {/* Destination hint */}
        <div style={{
          display: 'flex', alignItems: 'center', gap: 8,
          padding: '8px 18px',
          borderRadius: 99,
          background: 'rgba(255,255,255,0.06)',
          border: '1px solid rgba(255,255,255,0.1)',
        }}>
          <div style={{
            width: 6, height: 6, borderRadius: '50%',
            background: isAdmin ? '#d4a943' : '#43a8d4',
            animation: 'pulseDot 1.5s ease-in-out infinite',
          }} />
          <span style={{
            fontFamily: "'DM Sans', sans-serif",
            fontSize: 13,
            color: 'rgba(255,255,255,0.5)',
          }}>
            {isAdmin ? 'Opening Kitchen Dashboard…' : 'Loading the menu…'}
          </span>
        </div>
      </div>

      {/* Particle dots */}
      {[...Array(8)].map((_, i) => (
        <div key={i} style={{
          position: 'absolute',
          width: 4, height: 4,
          borderRadius: '50%',
          background: isAdmin ? 'rgba(212,169,67,0.6)' : 'rgba(67,169,212,0.6)',
          top: `${20 + Math.random() * 60}%`,
          left: `${10 + Math.random() * 80}%`,
          transition: `transform ${1 + i * 0.2}s ease, opacity 1s ease`,
          transform: phase === 'enter' ? 'scale(0)' : 'scale(1)',
          opacity: phase === 'enter' ? 0 : phase === 'hold' ? 0.8 : 0,
          animation: phase === 'hold' ? `float ${2 + i * 0.3}s ease-in-out infinite` : 'none',
        }} />
      ))}
    </div>
  );
}

// ── Main Auth Page ─────────────────────────────────────────────
export default function AuthPage() {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [form, setForm] = useState({ email: '', password: '', name: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [splash, setSplash] = useState<{ role: 'ADMIN' | 'CUSTOMER'; name: string } | null>(null);
  const [destination, setDestination] = useState<string>('/menu');
  const { login } = useAuthStore();
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const result = mode === 'login'
        ? await authApi.login(form.email, form.password)
        : await authApi.register(form.email, form.password, form.name);

      login(result.user, result.accessToken);

      const dest = result.user.role === 'ADMIN' ? '/kitchen' : '/menu';
      setDestination(dest);
      setSplash({ role: result.user.role, name: result.user.name });
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = (role: 'customer' | 'admin') => {
    setForm(role === 'admin'
      ? { email: 'admin@restaurant.com', password: 'admin123', name: '' }
      : { email: 'customer@example.com', password: 'customer123', name: '' });
    setMode('login');
  };

  const inputStyle: React.CSSProperties = {
    width: '100%', padding: '11px 14px',
    background: 'rgba(255,255,255,0.07)',
    border: '1.5px solid rgba(255,255,255,0.12)',
    borderRadius: 10, color: 'var(--cream-100)',
    fontFamily: "'DM Sans', sans-serif", fontSize: 14,
    outline: 'none', boxSizing: 'border-box',
    transition: 'border-color 0.2s',
  };

  const labelStyle: React.CSSProperties = {
    display: 'block', fontSize: 11, fontWeight: 600,
    color: 'rgba(253,249,237,0.5)',
    fontFamily: "'DM Mono', monospace",
    marginBottom: 6, letterSpacing: '0.1em', textTransform: 'uppercase',
  };

  return (
    <>
      {splash && (
        <WelcomeSplash
          role={splash.role}
          name={splash.name}
          onDone={() => router.push(destination)}
        />
      )}

      <div style={{
        minHeight: '100vh',
        background: 'linear-gradient(160deg, var(--espresso-950) 0%, var(--espresso-800) 100%)',
        display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
        padding: 16, position: 'relative', overflow: 'hidden',
      }}>
        {/* Background orbs */}
        <div style={{ position: 'absolute', top: '8%', right: '12%', width: 340, height: 340, borderRadius: '50%', background: 'radial-gradient(circle, rgba(212,169,67,0.09) 0%, transparent 70%)', pointerEvents: 'none' }} />
        <div style={{ position: 'absolute', bottom: '12%', left: '8%', width: 260, height: 260, borderRadius: '50%', background: 'radial-gradient(circle, rgba(212,169,67,0.05) 0%, transparent 70%)', pointerEvents: 'none' }} />
        <div style={{ position: 'absolute', top: '45%', left: '5%', width: 160, height: 160, borderRadius: '50%', background: 'radial-gradient(circle, rgba(93,136,78,0.08) 0%, transparent 70%)', pointerEvents: 'none' }} />

        {/* Logo */}
        <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: 12, textDecoration: 'none', marginBottom: 36 }}>
          <div style={{
            width: 48, height: 48,
            background: 'linear-gradient(135deg, var(--gold-400), var(--gold-600))',
            borderRadius: 14, display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: '0 4px 20px rgba(212,169,67,.4)',
          }}>
            <UtensilsCrossed size={24} color="white" />
          </div>
          <span style={{ fontFamily: "'Playfair Display', serif", fontSize: 26, fontWeight: 700, color: 'var(--cream-100)' }}>
            Ember <span style={{ color: 'var(--gold-400)' }}>&</span> Oak
          </span>
        </Link>

        {/* Card */}
        <div style={{
          width: '100%', maxWidth: 420,
          background: 'rgba(255,255,255,0.04)',
          backdropFilter: 'blur(20px)',
          border: '1px solid rgba(255,255,255,0.1)',
          borderRadius: 22, padding: 32,
          boxShadow: '0 24px 80px rgba(0,0,0,0.6)',
        }}>
          <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: 26, fontWeight: 700, color: 'var(--cream-100)', marginBottom: 4, textAlign: 'center' }}>
            {mode === 'login' ? 'Welcome back' : 'Create account'}
          </h2>
          <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 13, color: 'rgba(253,249,237,0.4)', textAlign: 'center', marginBottom: 24 }}>
            {mode === 'login' ? 'Sign in to continue' : 'Join the Ember & Oak family'}
          </p>

          {/* Tab switcher */}
          <div style={{ display: 'flex', background: 'rgba(0,0,0,0.3)', borderRadius: 12, padding: 4, marginBottom: 24, gap: 4 }}>
            {(['login', 'register'] as const).map(m => (
              <button key={m} onClick={() => setMode(m)} style={{
                flex: 1, padding: '9px 0', borderRadius: 9, border: 'none', cursor: 'pointer',
                fontFamily: "'DM Sans', sans-serif", fontSize: 13, fontWeight: 600,
                transition: 'all 0.25s',
                background: mode === m ? 'linear-gradient(135deg, var(--gold-400), var(--gold-600))' : 'transparent',
                color: mode === m ? 'var(--espresso-950)' : 'rgba(253,249,237,0.4)',
                boxShadow: mode === m ? '0 2px 10px rgba(184,135,26,.4)' : 'none',
              }}>
                {m === 'login' ? 'Sign In' : 'Register'}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {mode === 'register' && (
                <div>
                  <label style={labelStyle}>Full Name</label>
                  <input
                    value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                    required placeholder="John Doe" style={inputStyle}
                  />
                </div>
              )}
              <div>
                <label style={labelStyle}>Email</label>
                <input
                  type="email" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                  required placeholder="you@example.com" style={inputStyle}
                />
              </div>
              <div>
                <label style={labelStyle}>Password</label>
                <div style={{ position: 'relative' }}>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                    required minLength={6} placeholder="••••••••"
                    style={{ ...inputStyle, paddingRight: 44 }}
                  />
                  <button type="button" onClick={() => setShowPassword(v => !v)} style={{
                    position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)',
                    background: 'none', border: 'none', color: 'rgba(253,249,237,0.35)', cursor: 'pointer', padding: 4,
                  }}>
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <button type="submit" disabled={loading} style={{
                marginTop: 4, width: '100%', padding: '13px',
                borderRadius: 12, border: 'none', cursor: loading ? 'not-allowed' : 'pointer',
                background: loading ? 'rgba(184,135,26,0.4)' : 'linear-gradient(135deg, var(--gold-400), var(--gold-600))',
                color: 'var(--espresso-950)',
                fontFamily: "'DM Sans', sans-serif", fontSize: 15, fontWeight: 700,
                boxShadow: loading ? 'none' : '0 4px 20px rgba(184,135,26,.4)',
                transition: 'all 0.2s',
                letterSpacing: '0.01em',
              }}>
                {loading ? 'Please wait…' : mode === 'login' ? 'Sign In' : 'Create Account'}
              </button>
            </div>
          </form>

          {/* Demo accounts */}
          <div style={{ marginTop: 24, paddingTop: 20, borderTop: '1px solid rgba(255,255,255,0.08)' }}>
            <p style={{ textAlign: 'center', fontSize: 10, color: 'rgba(253,249,237,0.25)', fontFamily: "'DM Mono', monospace", letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: 12 }}>
              Try a demo account
            </p>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              <button onClick={() => fillDemo('customer')} style={{
                padding: '10px 12px', borderRadius: 10,
                border: '1px solid rgba(255,255,255,0.1)',
                background: 'rgba(255,255,255,0.04)',
                cursor: 'pointer', transition: 'all 0.2s',
                textAlign: 'left',
              }}
                onMouseEnter={e => (e.currentTarget.style.background = 'rgba(67,169,212,0.1)')}
                onMouseLeave={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.04)')}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 7, marginBottom: 3 }}>
                  <User size={13} color="rgba(67,169,212,0.9)" />
                  <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 13, fontWeight: 600, color: 'rgba(253,249,237,0.75)' }}>Customer</span>
                </div>
                <p style={{ fontFamily: "'DM Mono', monospace", fontSize: 10, color: 'rgba(253,249,237,0.3)', lineHeight: 1.5 }}>customer@example.com</p>
              </button>

              <button onClick={() => fillDemo('admin')} style={{
                padding: '10px 12px', borderRadius: 10,
                border: '1px solid rgba(255,255,255,0.1)',
                background: 'rgba(255,255,255,0.04)',
                cursor: 'pointer', transition: 'all 0.2s',
                textAlign: 'left',
              }}
                onMouseEnter={e => (e.currentTarget.style.background = 'rgba(212,169,67,0.1)')}
                onMouseLeave={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.04)')}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 7, marginBottom: 3 }}>
                  <ChefHat size={13} color="rgba(212,169,67,0.9)" />
                  <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 13, fontWeight: 600, color: 'rgba(253,249,237,0.75)' }}>Kitchen Admin</span>
                </div>
                <p style={{ fontFamily: "'DM Mono', monospace", fontSize: 10, color: 'rgba(253,249,237,0.3)', lineHeight: 1.5 }}>admin@restaurant.com</p>
              </button>
            </div>
          </div>
        </div>

        {/* Footer note */}
        <p style={{ marginTop: 24, fontFamily: "'DM Sans', sans-serif", fontSize: 12, color: 'rgba(253,249,237,0.2)' }}>
          Ember & Oak · Demo Application
        </p>
      </div>
    </>
  );
}
