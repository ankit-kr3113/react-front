import React from 'react';
import { Routes, Route, Link, useLocation } from 'react-router-dom';
import MqttDevices from './mqtt/MqttDevices';
import MqttDebug from './mqtt/MqttDebug';
import MqttSetup from './mqtt/MqttSetup';
import MqttDeviceEdit from './mqtt/MqttDeviceEdit';

export default function Mqtt() {
  const location = useLocation();
  const pathParts = location.pathname.split('/');
  // /dashboard/integration/device/mqtt -> length 5
  // /dashboard/integration/device/mqtt/debug -> length 6
  // /dashboard/integration/device/mqtt/edit -> length 6
  const currentTab = pathParts[5] || 'devices';

  return (
    <div className="animate-fade-in">
      <header className="page-header mb-4">
        <div className="d-flex align-center gap-3">
          <Link to="/dashboard/integration" className="btn btn-icon glass-card p-2" style={{ textDecoration: 'none' }}>
            ←
          </Link>
          <div className="d-flex align-baseline gap-2">
            <h1 className="m-0" style={{ fontSize: '1.8rem', fontWeight: 700 }}>MQTT</h1>
            <span className="text-muted opacity-50" style={{ fontSize: '1rem' }}>Integration</span>
          </div>
        </div>
      </header>

      <div className="page-body">
        <div className="row">
          <div className="col-lg-3 mb-4">
            <div className="list-group list-group-transparent mb-0 glass-card p-2">
              <Link
                to="/dashboard/integration/device/mqtt"
                className={`list-group-item list-group-item-action d-flex align-items-center rounded ${currentTab === 'devices' || pathParts.length === 5 ? 'active bg-primary text-white' : 'text-muted'}`}
                style={{ border: 'none', padding: '12px 16px' }}
              >
                <span className="icon mr-3" style={{ opacity: 0.7, marginRight: '10px' }}>📻</span>
                Devices
              </Link>
              <Link
                to="/dashboard/integration/device/mqtt/debug"
                className={`list-group-item list-group-item-action d-flex align-items-center rounded mt-1 ${currentTab === 'debug' ? 'active bg-primary text-white' : 'text-muted'}`}
                style={{ border: 'none', padding: '12px 16px' }}
              >
                <span className="icon mr-3" style={{ opacity: 0.7, marginRight: '10px' }}>🔍</span>
                Debug
              </Link>
              <Link
                to="/dashboard/integration/device/mqtt/setup"
                className={`list-group-item list-group-item-action d-flex align-items-center rounded mt-1 ${currentTab === 'setup' ? 'active bg-primary text-white' : 'text-muted'}`}
                style={{ border: 'none', padding: '12px 16px' }}
              >
                <span className="icon mr-3" style={{ opacity: 0.7, marginRight: '10px' }}>⚙️</span>
                Setup
              </Link>
              <a
                href="https://gladysassistant.com/docs/integrations/mqtt"
                target="_blank"
                rel="noopener noreferrer"
                className="list-group-item list-group-item-action d-flex align-items-center rounded mt-1 text-muted"
                style={{ border: 'none', padding: '12px 16px' }}
              >
                <span className="icon mr-3" style={{ opacity: 0.7, marginRight: '10px' }}>📖</span>
                Documentation
              </a>
            </div>
          </div>
          
          <div className="col-lg-9">
            <Routes>
              <Route path="/" element={<MqttDevices />} />
              <Route path="/debug" element={<MqttDebug />} />
              <Route path="/setup" element={<MqttSetup />} />
              <Route path="/edit" element={<MqttDeviceEdit />} />
              <Route path="/edit/:deviceSelector" element={<MqttDeviceEdit />} />
            </Routes>
          </div>
        </div>
      </div>
    </div>
  );
}
