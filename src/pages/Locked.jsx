import React, { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AppContext } from '../context/AppContext.jsx';

export default function Locked() {
  const { state, dispatch } = useContext(AppContext);
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleUnlock = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      await state.httpClient.post('/api/v1/session/unlock', { password });
      navigate('/dashboard');
    } catch (err) {
      setError('Invalid unlock code');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-box card glass-card text-center">
        <div className="empty-state-icon">🔒</div>
        <h2>Tablet Locked</h2>
        <p>Enter your code to unlock this device</p>
        
        {error && <div className="alert alert-danger">{error}</div>}
        
        <form onSubmit={handleUnlock}>
          <div className="form-group">
            <input 
              type="password" 
              className="form-control text-center" 
              style={{ fontSize: '2rem', letterSpacing: '0.5em' }}
              value={password} 
              onChange={e => setPassword(e.target.value)} 
              placeholder="••••"
              required
              autoFocus
            />
          </div>
          
          <button type="submit" className="btn btn-primary btn-block mt-4" disabled={loading}>
            {loading ? 'Unlocking...' : 'Unlock'}
          </button>
        </form>
        
        <div className="login-footer">
          <button onClick={() => dispatch({ type: 'LOGOUT' })} className="text-muted">
            Logout and switch user
          </button>
        </div>
      </div>
    </div>
  );
}
