import React, { useState, useEffect, useContext } from 'react';
import { Routes, Route, Link, useLocation } from 'react-router-dom';
import { AppContext } from '../context/AppContext.jsx';
import HouseSettings from './settings/HouseSettings.jsx';
import UserSettings from './settings/UserSettings.jsx';
import SessionSettings from './settings/SessionSettings.jsx';
import SystemSettings from './settings/SystemSettings.jsx';
import ServiceSettings from './settings/ServiceSettings.jsx';
import GatewaySettings from './settings/GatewaySettings.jsx';
import BackupSettings from './settings/BackupSettings.jsx';
import BackgroundJobs from './settings/BackgroundJobs.jsx';

export default function Settings() {
  const location = useLocation();
  const currentTab = location.pathname.split('/').pop() || 'system';

  const tabs = [
    { id: 'system', path: '/dashboard/settings', label: 'System', icon: '⚙️' },
    { id: 'house', path: '/dashboard/settings/house', label: 'House', icon: '🏠' },
    { id: 'users', path: '/dashboard/settings/users', label: 'Users', icon: '👥' },
    { id: 'sessions', path: '/dashboard/settings/sessions', label: 'Sessions', icon: '🔑' },
    { id: 'gateway', path: '/dashboard/settings/gateway', label: 'Gateway', icon: '🌐' },
    { id: 'services', path: '/dashboard/settings/services', label: 'Services', icon: '🛠️' }
  ];

  return (
    <div className="animate-fade-in">
      <header className="page-header mb-4">
        <h1 className="m-0" style={{ fontSize: '1.8rem', fontWeight: 700 }}>Settings</h1>
      </header>

      <div className="page-body">
        <div className="row">
          <div className="col-lg-3 mb-4">
            <div className="card glass-card border-0 p-2 shadow-lg sticky-top" style={{ top: '1rem' }}>
              <div className="nav flex-column nav-pills">
                {tabs.map(tab => (
                  <Link 
                    key={tab.id}
                    to={tab.path} 
                    className={`nav-link d-flex align-center gap-3 px-3 py-3 rounded-3 transition-all mb-1 ${currentTab === tab.id || (currentTab === 'settings' && tab.id === 'system') ? 'active bg-primary text-white shadow-primary' : 'hover-bg-white-10'}`}
                  >
                    <span>{tab.icon}</span>
                    <span style={{ fontWeight: 500 }}>{tab.label}</span>
                  </Link>
                ))}
              </div>
            </div>
          </div>

          <div className="col-lg-9">
            <div className="card glass-card border-0 p-4 shadow-lg min-vh-50">
              <Routes>
                <Route path="/" element={<SystemSettings />} />
                <Route path="/house" element={<HouseSettings />} />
                <Route path="/users" element={<UserSettings />} />
                <Route path="/sessions" element={<SessionSettings />} />
                <Route path="/gateway" element={<GatewaySettings />} />
                <Route path="/services" element={<ServiceSettings />} />
                <Route path="/backups" element={<BackupSettings />} />
                <Route path="/jobs" element={<BackgroundJobs />} />
              </Routes>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
