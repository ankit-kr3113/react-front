import React, { useState, useEffect, useContext, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { AppContext } from '../../../context/AppContext.jsx';

const CheckMqttPanel = () => {
  const { state } = useContext(AppContext);
  const [mqttStatus, setMqttStatus] = useState({ loaded: false, configured: false, connected: false });

  const checkStatus = useCallback(async () => {
    try {
      const res = await state.httpClient.get('/api/v1/service/mqtt/status');
      setMqttStatus({
        loaded: true,
        configured: res.configured,
        connected: res.connected
      });
    } catch (e) {
      console.error('Failed to check MQTT status', e);
    }
  }, [state.httpClient]);

  useEffect(() => {
    checkStatus();
  }, [checkStatus]);

  if (!mqttStatus.loaded) return null;

  if (!mqttStatus.configured) {
    return (
      <div className="alert alert-warning mb-4 animate-fade-in shadow-sm border-0 bg-glass-warning">
        <div className="d-flex align-center gap-3">
          <span style={{ fontSize: '1.5rem' }}>⚠️</span>
          <div>
            <strong>MQTT is not configured.</strong>
            <p className="m-0 small opacity-80">You need to setup your MQTT broker before adding devices.</p>
            <Link to="/dashboard/integration/device/mqtt/setup" className="btn btn-xs btn-outline-dark mt-2">
              Setup MQTT Broker
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (!mqttStatus.connected) {
    return (
      <div className="alert alert-danger mb-4 animate-fade-in shadow-sm border-0 bg-glass-danger">
         <div className="d-flex align-center gap-3">
          <span style={{ fontSize: '1.5rem' }}>📡</span>
          <div>
            <strong>MQTT is not connected.</strong>
            <p className="m-0 small opacity-80">Check your broker status and credentials in the setup page.</p>
            <Link to="/dashboard/integration/device/mqtt/setup" className="btn btn-xs btn-outline-dark mt-2">
              Verify Configuration
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return null;
};

export default CheckMqttPanel;
