import React, { useState, useEffect, useContext, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { AppContext } from '../../context/AppContext.jsx';

export default function OpenWeather() {
  const { state } = useContext(AppContext);
  const [apiKey, setApiKey] = useState('');
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState(null);

  const fetchConfig = useCallback(async () => {
    try {
      setLoading(true);
      const res = await state.httpClient.get('/api/v1/service/openweather/variable/OPENWEATHER_API_KEY');
      setApiKey(res.value || '');
    } catch (e) {
      console.error('Failed to fetch OpenWeather API key', e);
    } finally {
      setLoading(false);
    }
  }, [state.httpClient]);

  useEffect(() => {
    fetchConfig();
  }, [fetchConfig]);

  const handleSave = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await state.httpClient.post('/api/v1/service/openweather/variable/OPENWEATHER_API_KEY', {
        value: apiKey
      });
      // Start the service so changes take effect immediately
      await state.httpClient.post('/api/v1/service/openweather/start').catch(() => {});
      setStatus({ type: 'success', message: 'API Key saved and service started! Weather data will update shortly.' });
      setTimeout(() => setStatus(null), 4000);
    } catch (e) {
      setStatus({ type: 'danger', message: 'Failed to save API Key. Please verify your internet connection.' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="animate-fade-in">
      <header className="page-header mb-4">
        <div className="d-flex align-center gap-3">
          <Link to="/dashboard/integration" className="btn btn-icon glass-card p-2" style={{ textDecoration: 'none' }}>
            ←
          </Link>
          <div className="d-flex align-baseline gap-2">
            <h1 className="m-0" style={{ fontSize: '1.8rem', fontWeight: 700 }}>OpenWeather</h1>
            <span className="text-muted opacity-50" style={{ fontSize: '1rem' }}>Integration</span>
          </div>
        </div>
      </header>

      <div className="page-body">
        <div className="row">
          <div className="col-lg-3 mb-4">
             <div className="list-group list-group-transparent mb-0 glass-card p-2">
                <div className="list-group-item active bg-primary text-white rounded border-0" style={{ padding: '12px 16px' }}>
                  <span className="icon mr-3" style={{ marginRight: '10px' }}>☁️</span>
                  Configuration
                </div>
                <a 
                  href="https://gladysassistant.com/docs/integrations/openweather" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="list-group-item list-group-item-action rounded mt-1 text-muted border-0"
                  style={{ padding: '12px 16px' }}
                >
                  <span className="icon mr-3" style={{ opacity: 0.7, marginRight: '10px' }}>📖</span>
                  Documentation
                </a>
             </div>
          </div>
          
          <div className="col-lg-9">
            <div className="card glass-card">
              <div className="card-header p-4">
                <h3 className="card-title m-0">API Configuration</h3>
              </div>
              <div className="card-body p-4">
                {status && (
                  <div className={`alert alert-${status.type} bg-glass-${status.type} border-0 mb-4 animate-slide-in`}>
                    {status.message}
                  </div>
                )}
                
                <p className="text-muted mb-4">
                  To use the weather widget on your dashboard, you need an OpenWeather API key. 
                  You can get one for free on <a href="https://openweathermap.org/" target="_blank" rel="noopener noreferrer" className="text-primary">openweathermap.org</a>.
                </p>

                <div className={`dimmer ${loading ? 'active' : ''}`}>
                  <div className="loader"></div>
                  <div className="dimmer-content">
                    <form onSubmit={handleSave}>
                      <div className="form-group mb-4">
                        <label className="form-label small text-uppercase tracking-wider opacity-60 mb-2">OpenWeather API Key</label>
                        <div className="input-group glass-input-group">
                          <input 
                            type="password" 
                            className="form-control glass-input font-monospace" 
                            value={apiKey} 
                            onChange={e => setApiKey(e.target.value)}
                            placeholder="Enter your API Key (e.g. 52f5...)"
                            required
                          />
                          <button type="submit" className={`btn btn-primary px-4 ${loading ? 'loading' : ''}`} disabled={loading}>
                            {loading ? 'Saving...' : 'Save Configuration'}
                          </button>
                        </div>
                      </div>
                    </form>

                    <div className="mt-5 p-4 rounded bg-primary-10 border border-primary-20">
                      <h4 style={{ fontSize: '1rem', fontWeight: 600 }} className="mb-2">How to use?</h4>
                      <ol className="small m-0 pl-3 opacity-80">
                        <li>Save your API key above.</li>
                        <li>Go to your <Link to="/dashboard" className="text-primary font-weight-bold">Dashboard</Link>.</li>
                        <li>Click "Edit" and add the "Weather" widget.</li>
                        <li>Weather data will be updated automatically every hour.</li>
                      </ol>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
