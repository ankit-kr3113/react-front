import React, { useState, useContext } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { AppContext } from '../context/AppContext.jsx';

export default function ResetPassword() {
  const { state } = useContext(AppContext);
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');
  
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }
    
    setLoading(true);
    setError('');
    
    try {
      await state.httpClient.post('/api/v1/reset_password', { token, password });
      setSuccess(true);
      setTimeout(() => navigate('/login'), 3000);
    } catch(e) {
      setError('Failed to reset password. Link may be expired.');
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  if (!token) return <Navigate to="/login" />;

  return (
    <div className="login-page">
      <div className="login-box card glass-card">
        <div className="login-logo">
          <h2>Reset Password</h2>
          <p>Choose a new strong password</p>
        </div>

        {success ? (
          <div className="text-center">
            <div className="alert alert-success">
              Password reset successfully! Redirecting to login...
            </div>
            <Link to="/login" className="btn btn-primary btn-block mt-4">Login Now</Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            {error && <div className="alert alert-danger">{error}</div>}
            <div className="form-group">
              <label>New Password</label>
              <input 
                type="password" 
                className="form-control" 
                value={password} 
                onChange={e => setPassword(e.target.value)} 
                minLength="8"
                required
              />
            </div>
            <div className="form-group">
              <label>Confirm Password</label>
              <input 
                type="password" 
                className="form-control" 
                value={confirmPassword} 
                onChange={e => setConfirmPassword(e.target.value)} 
                required
              />
            </div>
            <button type="submit" className="btn btn-primary btn-block mt-4" disabled={loading}>
              {loading ? 'Resetting...' : 'Reset Password'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
