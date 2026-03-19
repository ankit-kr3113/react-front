import React, { useState, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { AppContext } from '../context/AppContext.jsx';

export default function Signup() {
  const { state, dispatch } = useContext(AppContext);
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    language: 'en',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleNext = async (e) => {
    if (e) e.preventDefault();
    if (step === 2) {
      setLoading(true);
      setError('');
      try {
        const signupRes = await state.httpClient.post('/api/v1/setup', formData);
        state.session.saveUser(signupRes);
        state.session.init();
        
        const user = await state.httpClient.get('/api/v1/me');
        dispatch({ type: 'SET_USER', payload: user });
        setStep(3);
      } catch (err) {
        setError('Failed to create account. Ensure backend is running and valid.');
        console.error(err);
      } finally {
        setLoading(false);
      }
    } else {
      setStep(step + 1);
    }
  };

  return (
    <div className="login-page">
      <div className="login-box card glass-card" style={{ maxWidth: '500px' }}>
        <div className="login-logo">
          <h2>Welcome to Gladys</h2>
          <p>Step {step} of 3</p>
        </div>

        {error && <div className="alert alert-danger">{error}</div>}

        {step === 1 && (
          <div className="text-center">
            <div className="empty-state-icon">🏠</div>
            <h3>Your Privacy First Home Assistant</h3>
            <p>Gladys is a privacy-first home assistant that runs on your local network. No data leaves your home without your permission.</p>
            <button className="btn btn-primary btn-block mt-4" onClick={handleNext}>
              Get Started
            </button>
          </div>
        )}

        {step === 2 && (
          <form onSubmit={handleNext}>
            <h3>Create your local account</h3>
            <div className="form-group">
              <label>Full Name</label>
              <input 
                name="name" 
                className="form-control" 
                value={formData.name} 
                onChange={handleInputChange} 
                required 
              />
            </div>
            <div className="form-group">
              <label>Email</label>
              <input 
                name="email" 
                type="email" 
                className="form-control" 
                value={formData.email} 
                onChange={handleInputChange} 
                required 
              />
            </div>
            <div className="form-group">
              <label>Password (min 8 chars)</label>
              <input 
                name="password" 
                type="password" 
                className="form-control" 
                value={formData.password} 
                onChange={handleInputChange} 
                required 
                minLength="8" 
              />
            </div>
            <button type="submit" className="btn btn-primary btn-block mt-4" disabled={loading}>
              {loading ? 'Creating Account...' : 'Continue'}
            </button>
          </form>
        )}

        {step === 3 && (
          <div className="text-center">
            <div className="empty-state-icon">🎉</div>
            <h3>Account Created!</h3>
            <p>Your local account is ready. Let's go to your dashboard.</p>
            <button className="btn btn-primary btn-block mt-4" onClick={() => navigate('/dashboard')}>
              Go to Dashboard
            </button>
          </div>
        )}

        <div className="login-footer">
          {step < 3 && <Link to="/login">Already have an account? Login</Link>}
        </div>
      </div>
    </div>
  );
}
