import React, { useState, useContext, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { AppContext } from '../context/AppContext.jsx';

export default function Login() {
  const { state, dispatch } = useContext(AppContext);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    // Check if instance is configured
    state.httpClient.get('/api/v1/setup').then(res => {
      if (!res.account_configured) {
        // Mock redirect
        console.warn('Instance not configured. Redirect to /signup normally.');
      }
    }).catch(e => console.error(e));
  }, [state.httpClient]);

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Email and password required');
      return;
    }
    
    setLoading(true);
    setError('');
    
    try {
      const loginRes = await state.httpClient.post('/api/v1/login', { email, password });
      state.session.saveUser(loginRes);
      state.session.init();
      
      const user = await state.httpClient.get('/api/v1/me');
      dispatch({ type: 'SET_USER', payload: user });
      
      navigate('/dashboard');
    } catch (err) {
      console.error(err);
      setError('Invalid credentials');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-box card">
        <div className="login-logo">
          <h2>Gladys Assistant</h2>
          <p>Login to your home</p>
        </div>
        
        {error && <div className="alert alert-danger">{error}</div>}
        
        <form onSubmit={handleLogin}>
          <div className="form-group">
            <label>Email</label>
            <input 
              type="email" 
              className="form-control" 
              value={email} 
              onChange={e => setEmail(e.target.value)} 
              placeholder="Email address"
            />
          </div>
          
          <div className="form-group">
            <label>Password</label>
            <input 
              type="password" 
              className="form-control" 
              value={password} 
              onChange={e => setPassword(e.target.value)} 
              placeholder="Password"
            />
          </div>
          
          <button type="submit" className="btn btn-primary btn-block mt-4" disabled={loading}>
            {loading ? 'Logging in...' : 'Login'}
          </button>
        </form>
        
        <div className="login-footer">
          <a href="#">Forgot password?</a>
        </div>
      </div>
    </div>
  );
}
