import React, { useState, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { AppContext } from '../context/AppContext.jsx';
import config from '../config';

export default function LoginGateway() {
  const { state, dispatch } = useContext(AppContext);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      // Gateway login would typically go to Gladys Plus API
      // For now, mirroring the Login.jsx logic but pointing to gateway concepts
      console.log('Logging in to Gladys Plus...', email);
      
      // In a real scenario, this would use a dedicated gateway client
      // For this migration, we assume the user follows the same logic
      const loginRes = await state.httpClient.post('/api/v1/gateway/login', { email, password });
      state.session.saveUser(loginRes);
      state.session.init();
      
      const user = await state.httpClient.get('/api/v1/me');
      dispatch({ type: 'SET_USER', payload: user });
      
      navigate('/dashboard');
    } catch (err) {
      setError('Invalid Gateway credentials');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-box card glass-card">
        <div className="login-logo">
          <h2>Gladys Plus</h2>
          <p>Access your home via the encrypted Gateway</p>
        </div>
        
        {error && <div className="alert alert-danger">{error}</div>}
        
        <form onSubmit={handleLogin}>
          <div className="form-group">
            <label>Gateway Email</label>
            <input 
              type="email" 
              className="form-control" 
              value={email} 
              onChange={e => setEmail(e.target.value)} 
              placeholder="email@example.com"
              required
            />
          </div>
          
          <div className="form-group">
            <label>Master Password</label>
            <input 
              type="password" 
              className="form-control" 
              value={password} 
              onChange={e => setPassword(e.target.value)} 
              placeholder="••••••••"
              required
            />
          </div>
          
          <button type="submit" className="btn btn-primary btn-block mt-4" disabled={loading}>
            {loading ? 'Connecting...' : 'Login to Gateway'}
          </button>
        </form>
        
        <div className="login-footer">
          <p><Link to="/forgot-password">Forgot password?</Link></p>
          <p className="mt-2">
            <small className="text-muted">
              Don't have an account? <Link to="/signup-gateway">Create a Gladys Plus account</Link>
            </small>
          </p>
        </div>
      </div>
    </div>
  );
}
