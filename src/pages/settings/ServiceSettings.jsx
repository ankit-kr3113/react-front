import React, { useState, useEffect, useContext } from 'react';
import { Link } from 'react-router-dom';
import { AppContext } from '../../context/AppContext.jsx';

const integrations = [
    { key: 'mqtt', type: 'device', icon: '📡' },
    { key: 'matter', type: 'device', icon: '♾️' },
    { key: 'zigbee2mqtt', type: 'device', icon: '🐝' },
    { key: 'zwave', type: 'device', icon: '🌊' },
    { key: 'openai', type: 'communication', icon: '🧠' },
    { key: 'telegram', type: 'communication', icon: '✈️' },
];

export default function ServiceSettings() {
  const { state } = useContext(AppContext);
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState({});

  const fetchServices = async () => {
    try {
      setLoading(true);
      const res = await state.httpClient.get('/api/v1/service');
      res.sort((s1, s2) => s1.name.localeCompare(s2.name));
      setServices(res);
    } catch (e) {
      console.error('Failed to fetch services', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchServices();
  }, [state.httpClient]);

  const toggleService = async (serviceName, currentStatus) => {
    const action = currentStatus === 'RUNNING' ? 'stop' : 'start';
    setUpdating(prev => ({ ...prev, [serviceName]: true }));
    try {
      const updatedService = await state.httpClient.post(`/api/v1/service/${serviceName}/${action}`);
      setServices(prev => prev.map(s => s.selector === serviceName ? updatedService : s));
    } catch (e) {
      console.error(`Failed to ${action} service ${serviceName}`, e);
    } finally {
      setUpdating(prev => ({ ...prev, [serviceName]: false }));
    }
  };

  if (loading) return <div className="spinner-wrapper"><div className="spinner"></div></div>;

  return (
    <div className="animate-fade-in">
      <div className="d-flex justify-between align-center mb-4">
        <h3 className="m-0" style={{ fontWeight: 600 }}>Background Services</h3>
        <span className="badge bg-primary-soft text-primary px-3 py-1 rounded-pill">
          {services.filter(s => s.status === 'RUNNING').length} Running
        </span>
      </div>

      <div className="table-wrapper glass-table">
        <table className="table">
          <thead>
            <tr>
              <th>Service</th>
              <th>Status</th>
              <th className="text-center">Active</th>
              <th className="text-right">Manage</th>
            </tr>
          </thead>
          <tbody>
            {services.map(s => {
              const integration = integrations.find(i => i.key === s.selector);
              const icon = integration?.icon || '🛠️';
              const isRunning = s.status === 'RUNNING';

              return (
                <tr key={s.id}>
                  <td>
                    <div className="d-flex align-center gap-3">
                      <span style={{ fontSize: '1.5rem' }}>{icon}</span>
                      <div>
                        <div style={{ fontWeight: 500 }}>{s.name}</div>
                        <div className="small text-muted opacity-60">
                          {s.selector}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td>
                    <span className={`badge rounded-pill px-3 ${
                      s.status === 'RUNNING' ? 'bg-success-soft text-success' : 
                      s.status === 'STOPPED' ? 'bg-white-10 text-muted' : 
                      'bg-danger-soft text-danger'
                    }`}>
                      {s.status}
                    </span>
                  </td>
                  <td className="text-center">
                    <div className="form-check form-switch d-inline-block">
                      <input 
                        className="form-check-input glass-switch" 
                        type="checkbox" 
                        id={`switch-${s.id}`}
                        checked={isRunning}
                        disabled={updating[s.selector] || s.status === 'UNKNOWN'}
                        onChange={() => toggleService(s.selector, s.status)}
                      />
                    </div>
                  </td>
                  <td className="text-right">
                    {integration && (
                        <Link 
                            to={`/dashboard/integration/${integration.type}/${s.selector}`}
                            className="btn btn-sm btn-icon glass-card"
                            title="Configure Integration"
                        >
                            ⚙️
                        </Link>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="mt-4 p-3 glass-card bg-info-soft border-0 rounded-4">
        <p className="m-0 small text-info d-flex align-center gap-2">
          <span>ℹ️</span>
          Services handle background tasks like device polling, MQTT connection, and external API integrations.
        </p>
      </div>
    </div>
  );
}
