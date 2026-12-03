import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Shield, Sparkles, ArrowRight, Lock, Mail } from 'lucide-react';

export const Login = () => {
  const { login, loading } = useAuth();
  const { success, error } = useToast();

  const [email, setEmail] = useState('admin@klubatelier.com');
  const [password, setPassword] = useState('Password123!');

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await login(email, password);
      success('Welcome back, Atelier Director. Session authorized.');
    } catch (err) {
      error(err.message || 'Authentication failed. Please verify credentials.');
    }
  };

  const autofillDemo = () => {
    setEmail('admin@klubatelier.com');
    setPassword('Password123!');
    success('Admin credentials loaded: admin@klubatelier.com');
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        width: '100vw',
        background: 'radial-gradient(ellipse at center, #FFFFFF 0%, #F5F5F5 70%, #EBEBEB 100%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '24px',
        position: 'relative',
        overflow: 'hidden'
      }}
    >
      {/* Subtle Electric Cyan ambient glow */}
      <div
        style={{
          position: 'absolute',
          top: '25%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          width: '540px',
          height: '540px',
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(0, 194, 203, 0.12) 0%, rgba(255, 255, 255, 0) 70%)',
          pointerEvents: 'none'
        }}
      />

      <div
        className="glass-card animate-fade-in"
        style={{
          width: '100%',
          maxWidth: '440px',
          padding: '40px 36px',
          background: '#FFFFFF',
          border: '1px solid #E0E0E0',
          boxShadow: '0 20px 48px rgba(0, 0, 0, 0.08), 0 4px 16px rgba(0, 0, 0, 0.03)',
          position: 'relative',
          zIndex: 10
        }}
      >
        {/* Monogram / Emblem with Signature Cyan Dot */}
        <div style={{ textAlign: 'center', marginBottom: '30px' }}>
          <div
            style={{
              width: '56px',
              height: '56px',
              margin: '0 auto 16px',
              borderRadius: '12px',
              background: '#0a0a0a',
              border: '1px solid rgba(0, 194, 203, 0.35)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#FFFFFF',
              fontSize: '1.4rem',
              fontWeight: 900,
              fontFamily: "'Cinzel', serif",
              boxShadow: '0 4px 16px rgba(0, 194, 203, 0.25)',
              position: 'relative'
            }}
          >
            K
            <span
              style={{
                display: 'inline-block',
                width: '7px',
                height: '7px',
                borderRadius: '50%',
                background: '#00c2cb',
                boxShadow: '0 0 8px #00c2cb',
                marginLeft: '2px',
                marginBottom: '8px'
              }}
            />
          </div>
          <h1
            style={{
              fontFamily: "'Cinzel', serif",
              fontSize: '1.5rem',
              fontWeight: 800,
              letterSpacing: '0.12em',
              color: '#0a0a0a',
              textTransform: 'uppercase',
              marginBottom: '6px'
            }}
          >
            KLUB ATELIER
          </h1>
          <p
            style={{
              fontFamily: "'Outfit', sans-serif",
              fontSize: '0.78rem',
              letterSpacing: '0.14em',
              textTransform: 'uppercase',
              color: '#00878e',
              fontWeight: 700
            }}
          >
            Enterprise Luxury Admin Portal
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
          <div>
            <label
              style={{
                display: 'block',
                fontFamily: "'Cinzel', serif",
                fontSize: '0.72rem',
                letterSpacing: '0.06em',
                color: '#6e6e6e',
                marginBottom: '8px',
                textTransform: 'uppercase',
                fontWeight: 700
              }}
            >
              Atelier Identification (Email)
            </label>
            <div style={{ position: 'relative' }}>
              <input
                type="email"
                required
                className="input-atelier"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@klubatelier.com"
                style={{ paddingLeft: '38px' }}
              />
              <Mail
                size={16}
                color="#6e6e6e"
                style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }}
              />
            </div>
          </div>

          <div>
            <label
              style={{
                display: 'block',
                fontFamily: "'Cinzel', serif",
                fontSize: '0.72rem',
                letterSpacing: '0.06em',
                color: '#6e6e6e',
                marginBottom: '8px',
                textTransform: 'uppercase',
                fontWeight: 700
              }}
            >
              Cryptographic Key (Password)
            </label>
            <div style={{ position: 'relative' }}>
              <input
                type="password"
                required
                className="input-atelier"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                style={{ paddingLeft: '38px' }}
              />
              <Lock
                size={16}
                color="#6e6e6e"
                style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }}
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn-cyan-primary"
            style={{
              width: '100%',
              justifyContent: 'center',
              padding: '13px',
              marginTop: '8px',
              cursor: loading ? 'wait' : 'pointer'
            }}
          >
            {loading ? (
              <span>Authenticating Session...</span>
            ) : (
              <>
                <span>Access Atelier Console</span>
                <ArrowRight size={16} />
              </>
            )}
          </button>
        </form>

        {/* Quick Demo Pre-fill helper */}
        <div
          style={{
            marginTop: '24px',
            paddingTop: '18px',
            borderTop: '1px solid #E0E0E0',
            display: 'flex',
            flexDirection: 'column',
            gap: '10px'
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.75rem', color: '#6e6e6e', fontWeight: 500 }}>Preset Admin Credentials:</span>
            <button
              type="button"
              onClick={autofillDemo}
              style={{
                background: 'rgba(0, 194, 203, 0.1)',
                border: '1px solid rgba(0, 194, 203, 0.3)',
                color: '#00878e',
                padding: '4px 10px',
                borderRadius: '6px',
                fontSize: '0.7rem',
                fontFamily: "'Outfit', sans-serif",
                fontWeight: 700,
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px'
              }}
            >
              <Sparkles size={12} color="#00c2cb" />
              Auto Fill
            </button>
          </div>
          <div
            style={{
              background: '#F5F5F5',
              border: '1px solid #E0E0E0',
              borderRadius: '6px',
              padding: '8px 12px',
              fontSize: '0.75rem',
              color: '#0a0a0a',
              fontFamily: 'monospace',
              fontWeight: 600
            }}
          >
            admin@klubatelier.com / Password123!
          </div>
        </div>
      </div>
    </div>
  );
};
