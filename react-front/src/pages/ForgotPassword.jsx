import React, { useState, useContext } from 'react';
import { Link } from 'react-router-dom';
import { AppContext } from '../context/AppContext.jsx';

export default function ForgotPassword() {
  const { state } = useContext(AppContext);
  const [email, setEmail] = useState('');
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    try {
      await state.httpClient.post('/api/v1/forgot_password', { email });
      setSuccess(true);
    } catch(e) {
      setError('Failed to send reset link. Check your email address.');
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-box card glass-card">
        <div className="login-logo">
          <h2>Forgot Password</h2>
          <p>We'll send you a link to reset your password</p>
        </div>

        {success ? (
          <div className="text-center">
            <div className="alert alert-success">
              Email sent! Please check your inbox for instructions.
            </div>
            <Link to="/login" className="btn btn-outline btn-block mt-4">Back to Login</Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            {error && <div className="alert alert-danger">{error}</div>}
            <div className="form-group">
              <label>Email Address</label>
              <input 
                type="email" 
                className="form-control" 
                value={email} 
                onChange={e => setEmail(e.target.value)} 
                placeholder="email@example.com"
                required
              />
            </div>
            <button type="submit" className="btn btn-primary btn-block mt-4" disabled={loading}>
              {loading ? 'Sending...' : 'Send Reset Link'}
            </button>
            <div className="login-footer">
              <Link to="/login">Back to Login</Link>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
