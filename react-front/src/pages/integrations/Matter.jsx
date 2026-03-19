import React from 'react';
import { Routes, Route, Link, useLocation } from 'react-router-dom';
import MatterDevices from './matter/MatterDevices';
import MatterDiscover from './matter/MatterDiscover';
import MatterSettings from './matter/MatterSettings';

function MatterDiscoverWrapper() {
  // We keep MatterDiscover in the same file as before or move it.
  // Actually, I'll move it to its own file for consistency.
  return <MatterDiscover />;
}

export default function Matter() {
  const location = useLocation();
  const pathParts = location.pathname.split('/');
  // /dashboard/integration/device/matter -> length 5
  // /dashboard/integration/device/matter/discover -> length 6
  const currentTab = pathParts[5] || 'devices';

  return (
    <div className="animate-fade-in">
      <header className="page-header mb-4">
        <div className="d-flex align-center gap-3">
          <Link to="/dashboard/integration" className="btn btn-icon glass-card p-2" style={{ textDecoration: 'none' }}>
            ←
          </Link>
          <div className="d-flex align-baseline gap-2">
            <h1 className="m-0" style={{ fontSize: '1.8rem', fontWeight: 700 }}>Matter</h1>
            <span className="text-muted opacity-50" style={{ fontSize: '1rem' }}>Integration</span>
          </div>
        </div>
      </header>

      <div className="page-body">
        <div className="row">
          <div className="col-lg-3 mb-4">
            <div className="list-group list-group-transparent mb-0 glass-card p-2">
              <Link
                to="/dashboard/integration/device/matter"
                className={`list-group-item list-group-item-action d-flex align-items-center rounded ${currentTab === 'devices' || pathParts.length === 5 ? 'active bg-primary text-white' : 'text-muted'}`}
                style={{ border: 'none', padding: '12px 16px' }}
              >
                <span className="icon mr-3" style={{ opacity: 0.7, marginRight: '10px' }}>🔌</span>
                Devices
              </Link>
              <Link
                to="/dashboard/integration/device/matter/discover"
                className={`list-group-item list-group-item-action d-flex align-items-center rounded mt-1 ${currentTab === 'discover' ? 'active bg-primary text-white' : 'text-muted'}`}
                style={{ border: 'none', padding: '12px 16px' }}
              >
                <span className="icon mr-3" style={{ opacity: 0.7, marginRight: '10px' }}>🔍</span>
                Discover
              </Link>
              <Link
                to="/dashboard/integration/device/matter/settings"
                className={`list-group-item list-group-item-action d-flex align-items-center rounded mt-1 ${currentTab === 'settings' ? 'active bg-primary text-white' : 'text-muted'}`}
                style={{ border: 'none', padding: '12px 16px' }}
              >
                <span className="icon mr-3" style={{ opacity: 0.7, marginRight: '10px' }}>⚙️</span>
                Settings
              </Link>
              <a
                href="https://gladysassistant.com/docs/integrations/matter"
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
              <Route path="/" element={<MatterDevices />} />
              <Route path="/discover" element={<MatterDiscover />} />
              <Route path="/settings" element={<MatterSettings />} />
            </Routes>
          </div>
        </div>
      </div>
    </div>
  );
}
