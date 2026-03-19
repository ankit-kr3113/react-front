import React, { useState } from 'react';

export default function GatewayLoginForm({ onLogin, onCancel, status, step2, onLogin2FA }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [twoFactorCode, setTwoFactorCode] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!step2) {
      onLogin(email, password);
    } else {
      onLogin2FA(twoFactorCode);
    }
  };

  return (
    <div className="animate-fade-in d-flex justify-center py-5">
      <div className="card glass-card border-0 shadow-lg p-5" style={{ width: '100%', maxWidth: '450px' }}>
        <div className="text-center mb-4">
          <h3 style={{ fontWeight: 700 }}>{step2 ? 'Two-Factor Authentication' : 'Login to Gladys Plus'}</h3>
          <p className="small text-muted">Enter your credentials to connect your instance.</p>
        </div>

        <form onSubmit={handleSubmit}>
          {status === 'error' && (
            <div className="alert alert-danger bg-danger-soft text-danger border-0 rounded-3 mb-4">
               Invalid email or password.
            </div>
          )}

          {!step2 ? (
            <>
              <div className="mb-3">
                <label className="small text-muted text-uppercase mb-2 d-block">Email Address</label>
                <input 
                  type="email" 
                  className="form-control glass-input" 
                  required 
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="name@example.com"
                />
              </div>
              <div className="mb-4">
                <label className="small text-muted text-uppercase mb-2 d-block">Password</label>
                <input 
                  type="password" 
                  className="form-control glass-input" 
                  required 
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="••••••••"
                />
              </div>
            </>
          ) : (
            <div className="mb-4 text-center">
              <label className="small text-muted text-uppercase mb-3 d-block">6-Digit Code</label>
              <input 
                type="text" 
                className="form-control glass-input text-center font-weight-bold" 
                style={{ fontSize: '1.5rem', letterSpacing: '0.5rem' }}
                maxLength="6"
                required 
                autoFocus
                value={twoFactorCode}
                onChange={e => setTwoFactorCode(e.target.value)}
                placeholder="000000"
              />
              <p className="small text-muted mt-3">Enter the code from your authenticator app.</p>
            </div>
          )}

          <div className="d-grid gap-3">
            <button 
                type="submit" 
                className={`btn btn-primary rounded-pill py-3 shadow-primary ${status === 'loading' ? 'loading' : ''}`}
                disabled={status === 'loading'}
            >
              {step2 ? 'Verify & Connect' : 'Login'}
            </button>
            <button type="button" className="btn btn-outline-secondary rounded-pill py-3" onClick={onCancel}>
              Cancel
            </button>
          </div>
        </form>

        {!step2 && (
            <div className="text-right mt-3">
                <a href="https://plus.gladysassistant.com/forgot-password" target="_blank" rel="noopener noreferrer" className="small text-primary opacity-80 decoration-none">
                    Forgot password?
                </a>
            </div>
        )}
      </div>
    </div>
  );
}
