import React, { useState, useEffect, useContext, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { AppContext } from '../../../context/AppContext.jsx';

export default function MatterDiscover() {
  const { state } = useContext(AppContext);
  const [pairingCode, setPairingCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [matterEnabled, setMatterEnabled] = useState(null);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  const loadConfiguration = useCallback(async () => {
    try {
      const res = await state.httpClient.get('/api/v1/service/matter/variable/MATTER_ENABLED');
      setMatterEnabled(res.value === 'true');
    } catch (e) {
      setMatterEnabled(false);
    }
  }, [state.httpClient]);

  useEffect(() => {
    loadConfiguration();
  }, [loadConfiguration]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await state.httpClient.post('/api/v1/service/matter/pair-device', {
        pairing_code: pairingCode
      });
      navigate('/dashboard/integration/device/matter');
    } catch (e) {
      setError(e.response?.data?.error || 'Failed to pair device. Please check your code and ensure the device is in pairing mode.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card glass-card animate-fade-in">
      <div className="card-header p-4">
        <h3 className="card-title m-0">Discover Matter Devices</h3>
      </div>
      <div className="card-body p-4">
        {matterEnabled === false && (
          <div className="alert alert-warning mb-4">
            Matter is currently disabled. Please enable it in the Settings tab before pairing.
          </div>
        )}
        
        <div className="bg-white-5 p-4 rounded mb-4">
          <p className="mb-0">
            Matter allows you to pair devices from different ecosystems (Apple Home, Google Home, Amazon Alexa) directly with Gladys. 
            Once in pairing mode, your device will provide a setup code (QR or numeric).
          </p>
        </div>

        {error && <div className="alert alert-danger mb-4">{error}</div>}

        <form onSubmit={handleSubmit} style={{ maxWidth: '400px' }}>
          <div className="form-group mb-4">
            <label className="form-label font-weight-bold mb-2">Matter Pairing Code</label>
            <input 
              type="text" 
              className="form-control glass-input" 
              value={pairingCode} 
              onChange={e => setPairingCode(e.target.value)}
              placeholder="e.g. 1234-567-8901"
              required
              disabled={!matterEnabled || loading}
              style={{ fontSize: '1.2rem', letterSpacing: '2px', textAlign: 'center' }}
            />
            <small className="text-muted mt-2 d-block">
              Enter the 11 or 21-digit numeric code provided by your device.
            </small>
          </div>
          <button 
            type="submit" 
            className={`btn btn-primary btn-block ${loading ? 'loading' : ''}`} 
            disabled={!matterEnabled || loading}
          >
            {loading ? 'Pairing...' : 'Commission Device'}
          </button>
        </form>
      </div>
    </div>
  );
}
