import React, { useState, useEffect, useContext, useCallback } from 'react';
import { AppContext } from '../../../context/AppContext.jsx';

const SetupForm = ({ config, setConfig, loading, onSave }) => {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <form onSubmit={(e) => { e.preventDefault(); onSave(); }}>
      <div className="form-group mb-3">
        <label className="form-label small text-muted mb-1">Broker URL</label>
        <input 
          type="text" 
          className="form-control glass-input font-monospace" 
          value={config.mqttUrl || ''} 
          onChange={e => setConfig({ ...config, mqttUrl: e.target.value })}
          placeholder="mqtt://localhost:1883"
          disabled={config.useEmbeddedBroker || loading}
        />
        <small className="text-muted">Standard is mqtt://ADDRESS:1883</small>
      </div>

      <div className="form-group mb-3">
        <label className="form-label small text-muted mb-1">Username</label>
        <input 
          type="text" 
          className="form-control glass-input" 
          value={config.mqttUsername || ''} 
          onChange={e => setConfig({ ...config, mqttUsername: e.target.value })}
          placeholder="Optional"
          autoComplete="off"
          disabled={loading}
        />
      </div>

      <div className="form-group mb-3">
        <label className="form-label small text-muted mb-1">Password</label>
        <div className="input-group glass-input-group">
          <input 
            type={showPassword ? 'text' : 'password'} 
            className="form-control glass-input" 
            value={config.mqttPassword || ''} 
            onChange={e => setConfig({ ...config, mqttPassword: e.target.value })}
            placeholder="Optional"
            autoComplete="off"
            disabled={loading}
          />
          <button 
            type="button" 
            className="btn btn-outline-white-20" 
            onClick={() => setShowPassword(!showPassword)}
          >
            {showPassword ? '🔒' : '👁️'}
          </button>
        </div>
      </div>

      <div className="form-group mt-4">
        <button type="submit" className={`btn btn-primary ${loading ? 'loading' : ''}`} disabled={loading}>
          {loading ? 'Connecting...' : 'Save and Connect'}
        </button>
      </div>
    </form>
  );
};

export default function MqttSetup() {
  const { state } = useContext(AppContext);
  const { httpClient } = state;

  const [config, setConfig] = useState({
    mqttUrl: '',
    mqttUsername: '',
    mqttPassword: '',
    useEmbeddedBroker: false
  });
  const [mqttStatus, setMqttStatus] = useState(null);
  const [loading, setLoading] = useState(false);
  const [installing, setInstalling] = useState(false);
  const [sysInfo, setSysInfo] = useState({ dockerBased: false, networkModeValid: false });
  const [energyFeature, setEnergyFeature] = useState('');
  const [savingEnergy, setSavingEnergy] = useState(false);
  const [devices, setDevices] = useState([]);

  const fetchConfig = useCallback(async () => {
    try {
      const res = await httpClient.get('/api/v1/service/mqtt/config');
      setConfig(res);
      
      const status = await httpClient.get('/api/v1/service/mqtt/status');
      setMqttStatus(status);
      
      const energyRes = await httpClient.get('/api/v1/energy_price/default_electric_meter_feature_id').catch(() => ({}));
      setEnergyFeature(energyRes.value || '');

      const devicesRes = await httpClient.get('/api/v1/device').catch(() => []);
      setDevices(devicesRes);
    } catch (e) {
      console.error('Failed to fetch MQTT config/status/energy', e);
    }
  }, [httpClient]);

  useEffect(() => {
    fetchConfig();
  }, [fetchConfig]);

  const handleSave = async () => {
    setLoading(true);
    try {
      await httpClient.post('/api/v1/service/mqtt/config', config);
      // After save, the backend starts the service. We wait a bit and re-fetch status.
      setTimeout(fetchConfig, 2000);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const installEmbeddedBroker = async () => {
    setInstalling(true);
    try {
      await httpClient.post('/api/v1/service/mqtt/config/docker');
      setConfig({ ...config, useEmbeddedBroker: true, mqttUrl: 'mqtt://localhost' });
      setTimeout(fetchConfig, 3000);
    } catch (e) {
      console.error(e);
    } finally {
      setInstalling(false);
    }
  };

  const saveEnergyFeature = async () => {
    setSavingEnergy(true);
    try {
      await httpClient.post('/api/v1/energy_price/default_electric_meter_feature_id', {
        value: energyFeature
      });
      alert('Energy feature saved successfully!');
    } catch (e) {
      console.error(e);
      alert('Failed to save energy feature.');
    } finally {
      setSavingEnergy(false);
    }
  };

  return (
    <div className="animate-fade-in mt-2">
      <div className="card glass-card">
        <div className="card-header p-4">
          <h3 className="card-title m-0">MQTT Broker Setup</h3>
        </div>
        <div className="card-body p-4">
          <p className="text-muted mb-4">
            Gladys uses the MQTT protocol to communicate with many devices (Zigbee, DIY sensors, etc). 
            You can either use Gladys' built-in broker (if running in Docker) or connect to an existing one.
          </p>

          {mqttStatus?.connected ? (
            <div className="alert alert-success bg-glass-success border-0 mb-4 d-flex align-center gap-3">
              <span style={{ fontSize: '1.5rem' }}>✅</span>
              <div>
                <strong>Connected to MQTT Broker!</strong>
                <p className="m-0 small">Gladys is successfully communicating with your broker.</p>
              </div>
            </div>
          ) : mqttStatus?.configured ? (
            <div className="alert alert-warning bg-glass-warning border-0 mb-4 d-flex align-center gap-3">
              <span style={{ fontSize: '1.5rem' }}>⌛</span>
              <div>
                <strong>Broker configured but not connected.</strong>
                <p className="m-0 small">Please check your broker URL and credentials.</p>
              </div>
            </div>
          ) : null}

          <div className="mb-4 p-4 rounded bg-white-5 border border-white-10">
            <div className="form-group mb-0">
               <label className="d-flex align-center gap-3 cursor-pointer m-0">
                 <div className="custom-switch">
                   <input 
                     type="checkbox" 
                     className="custom-switch-input"
                     checked={config.useEmbeddedBroker}
                     onChange={(e) => setConfig({ ...config, useEmbeddedBroker: e.target.checked, mqttUrl: e.target.checked ? 'mqtt://localhost' : config.mqttUrl })}
                   />
                   <span className="custom-switch-indicator"></span>
                 </div>
                 <div>
                   <span className="font-weight-bold d-block">Use Gladys' built-in MQTT Broker</span>
                   <span className="small text-muted">Recommended for Docker users. Simplifies setup drastically.</span>
                 </div>
               </label>
            </div>
            
            {config.useEmbeddedBroker && !mqttStatus?.brokerContainerAvailable && (
              <div className="mt-3 p-3 bg-primary-10 rounded border border-primary-20">
                <p className="small mb-3">Gladys can automatically install and manage a Mosquitto MQTT broker container for you.</p>
                <button 
                  className={`btn btn-sm btn-primary ${installing ? 'loading' : ''}`} 
                  onClick={installEmbeddedBroker}
                  disabled={installing}
                >
                  {installing ? 'Installing Mosquitto...' : 'Install Mosquitto Container'}
                </button>
              </div>
            )}
          </div>

          <div className="border-top border-white-10 pt-4 mb-5">
            <h4 className="mb-3" style={{ fontSize: '1.1rem' }}>Configuration Details</h4>
            <SetupForm config={config} setConfig={setConfig} loading={loading} onSave={handleSave} />
          </div>

          <div className="border-top border-white-10 pt-4">
            <div className="d-flex justify-between align-center mb-3">
              <h4 className="m-0" style={{ fontSize: '1.1rem' }}>Energy Tracking</h4>
              <button 
                className={`btn btn-sm btn-outline-primary ${savingEnergy ? 'loading' : ''}`} 
                onClick={saveEnergyFeature}
                disabled={savingEnergy}
              >
                {savingEnergy ? 'Saving...' : 'Save Energy Config'}
              </button>
            </div>
            <p className="small text-muted mb-3">
              Select the main electric meter device feature to enable energy consumption graphs on your dashboard.
            </p>
            <div className="form-group">
              <select 
                className="form-control glass-input" 
                value={energyFeature} 
                onChange={e => setEnergyFeature(e.target.value)}
              >
                <option value="">None selected</option>
                {devices.map(d => (
                  <optgroup key={d.selector} label={d.name}>
                    {(d.features || []).filter(f => f.category === 'energy-sensor' || f.type === 'energy').map(f => (
                      <option key={f.selector} value={f.selector}>{f.name} ({f.selector})</option>
                    ))}
                  </optgroup>
                ))}
              </select>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
