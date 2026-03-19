import React, { useState, useEffect, useContext, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { AppContext } from '../context/AppContext.jsx';
import WeatherBox from '../components/widgets/WeatherBox.jsx';
import CameraBox from '../components/widgets/CameraBox.jsx';
import DeviceControlBox from '../components/widgets/DeviceControlBox.jsx';
import SceneBox from '../components/widgets/SceneBox.jsx';
import ClockBox from '../components/widgets/ClockBox.jsx';
import ChartBox from '../components/widgets/ChartBox.jsx';
import TemperatureBox from '../components/widgets/TemperatureBox.jsx';
import HumidityBox from '../components/widgets/HumidityBox.jsx';
import AlarmBox from '../components/widgets/AlarmBox.jsx';
import EnergyConsumptionBox from '../components/widgets/EnergyConsumptionBox.jsx';
import UserPresenceBox from '../components/widgets/UserPresenceBox.jsx';
import GaugeBox from '../components/widgets/GaugeBox.jsx';
import MusicBox from '../components/widgets/MusicBox.jsx';

export default function Dashboard() {
  const { selector } = useParams();
  const navigate = useNavigate();
  const { state } = useContext(AppContext);
  
  const [dashboards, setDashboards] = useState([]);
  const [currentDashboard, setCurrentDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [fullScreen, setFullScreen] = useState(false);
  const [duckDbMigrationJob, setDuckDbMigrationJob] = useState(null);
  const [tabletMode, setTabletMode] = useState(false);
  const [togglingTablet, setTogglingTablet] = useState(false);

  useEffect(() => {
    loadDashboards();
    getDuckDbMigrationJob();
    getTabletMode();
  }, [state.httpClient]);

  useEffect(() => {
    if (dashboards.length > 0) {
      const activeSelector = selector || dashboards[0].selector;
      loadCurrentDashboard(activeSelector);
    }
  }, [selector, dashboards, state.httpClient]);

  const loadDashboards = async () => {
    try {
      const res = await state.httpClient.get('/api/v1/dashboard');
      setDashboards(res);
      setLoading(false);
    } catch(e) {
      console.error(e);
      setError(true);
      setLoading(false);
    }
  };

  const getDuckDbMigrationJob = async () => {
    try {
      const jobs = await state.httpClient.get('/api/v1/job', {
        type: 'migrate-sqlite-to-duckdb',
        take: 1
      });
      if (jobs.length > 0) {
        setDuckDbMigrationJob(jobs[0]);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const getTabletMode = async () => {
    try {
      const session = await state.httpClient.get('/api/v1/session/tablet_mode');
      setTabletMode(session?.tablet_mode || false);
    } catch (e) {
      console.error('Could not get tablet mode', e);
    }
  };

  const toggleTabletMode = async () => {
    setTogglingTablet(true);
    const newMode = !tabletMode;
    try {
      await state.httpClient.post('/api/v1/session/tablet_mode', { tablet_mode: newMode });
      setTabletMode(newMode);
    } catch (e) {
      console.error('Failed to toggle tablet mode', e);
    } finally {
      setTogglingTablet(false);
    }
  };

  const saveDashboardOrder = async (newOrder) => {
    try {
      const selectors = newOrder.map(d => d.selector);
      await state.httpClient.post('/api/v1/dashboard/order', selectors);
    } catch (e) {
      console.error('Failed to save dashboard order', e);
    }
  };

  const loadCurrentDashboard = async (sel) => {
    try {
      const res = await state.httpClient.get(`/api/v1/dashboard/${sel}`);
      setCurrentDashboard(res);
    } catch(e) {
      console.error(e);
    }
  };

  const toggleFullScreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen();
      setFullScreen(true);
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen();
        setFullScreen(false);
      }
    }
  };

  const renderBox = (box, colIndex, index) => {
    const key = `${colIndex}_${index}`;
    switch (box.type) {
      case 'weather':
        return <WeatherBox key={key} box={box} x={colIndex} y={index} />;
      case 'camera':
        return <CameraBox key={key} box={box} />;
      case 'devices-in-room':
      case 'devices':
        return <DeviceControlBox key={key} box={box} />;
      case 'scene':
        return <SceneBox key={key} box={box} />;
      case 'clock':
        return <ClockBox key={key} box={box} />;
      case 'chart':
        return <ChartBox key={key} box={box} />;
      case 'room-temperature':
      case 'temperature-in-room':
        return <TemperatureBox key={key} box={box} />;
      case 'room-humidity':
      case 'humidity-in-room':
        return <HumidityBox key={key} box={box} />;
      case 'alarm':
        return <AlarmBox key={key} box={box} />;
      case 'energy-consumption':
        return <EnergyConsumptionBox key={key} box={box} />;
      case 'user-presence':
        return <UserPresenceBox key={key} box={box} />;
      case 'gauge':
        return <GaugeBox key={key} box={box} />;
      case 'music':
        return <MusicBox key={key} box={box} />;
      default:
        return <div key={key} className="p-4 text-center text-muted">Widget {box.type} coming soon</div>;
    }
  };

  if (loading) return <div className="spinner-wrapper"><div className="spinner"></div></div>;
  
  return (
    <div className="page">
      <div className="page-main">
        <div className={loading ? 'dimmer active' : 'dimmer'}>
          <div className="loader"><div className="spinner"></div></div>
          <div className="dimmer-content">
            <div className="my-3 my-md-5 dashboard">
              <div className="container">
                <div className="d-flex justify-content-between align-items-center mb-4">
                  <div className="d-flex align-items-center gap-3">
                    {dashboards.length > 0 && (
                      <div className="dropdown" style={{ position: 'relative' }}>
                        <button 
                          className="btn btn-secondary dropdown-toggle d-flex align-center gap-2"
                          onClick={() => setDropdownOpen(!dropdownOpen)}
                          style={{ padding: '0.5rem 1rem' }}
                        >
                          {currentDashboard?.name || 'Dashboard'}
                        </button>
                        {dropdownOpen && (
                          <div className="dropdown-menu glass-card mt-2 p-2 show" style={{ position: 'absolute', top: '100%', left: 0, minWidth: '220px', zIndex: 100 }}>
                            <div className="dropdown-header small text-uppercase fw-bold text-muted mb-2 px-2" style={{ letterSpacing: '0.05em' }}>Switch Dashboard</div>
                            {dashboards.map(d => (
                              <button 
                                key={d.selector}
                                className={`dropdown-item w-100 text-left p-2 mb-1 rounded-sm ${currentDashboard?.selector === d.selector ? 'bg-primary text-white shadow-sm' : 'hover-bg-light'}`}
                                onClick={() => {
                                  navigate(`/dashboard/${d.selector}`);
                                  setDropdownOpen(false);
                                }}
                              >
                                {d.name}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="d-flex align-items-center gap-2">
                    <button 
                      className={`btn btn-outline ${tabletMode ? 'btn-primary' : ''} ${togglingTablet ? 'loading' : ''}`} 
                      title="Toggle Tablet Mode"
                      onClick={toggleTabletMode}
                      disabled={togglingTablet}
                    >
                      <span className="d-none d-md-inline">{tabletMode ? 'Exit Tablet' : 'Tablet Mode'}</span> 📱
                    </button>
                    {!fullScreen && (
                      <button className="btn btn-outline" onClick={toggleFullScreen} title="Full Screen">
                        <span className="d-none d-md-inline">Full Screen</span> 🖥️
                      </button>
                    )}
                    {currentDashboard && (
                      <button 
                        className="btn btn-outline" 
                        style={{ borderColor: 'var(--primary)', color: 'var(--primary)' }}
                        onClick={() => navigate(`/dashboard/${currentDashboard.selector}/edit`)}
                      >
                        <span className="d-none d-md-inline">Edit Dashboard</span> ✏️
                      </button>
                    )}
                    <button 
                      className="btn btn-primary"
                      onClick={() => navigate('/dashboard/new/edit')}
                    >
                      <span className="d-none d-md-inline">New Dashboard</span> ➕
                    </button>
                  </div>
                </div>

                {error && <div className="alert alert-danger">Failed to load dashboards</div>}
                {duckDbMigrationJob && duckDbMigrationJob.status === 'in-progress' && (
                  <div className="alert alert-info">
                    Database migration is currently in progress ({Math.round((duckDbMigrationJob.progress || 0) * 100)}%). Your system may be slower during this time.
                  </div>
                )}
                
                {!currentDashboard && !error && !loading && (
                  <div className="empty-state">
                    <img src="/assets/images/undraw_personalization.svg" alt="No Dashboard" onError={(e) => {
                      e.target.style.display = 'none';
                      e.target.nextSibling.style.display = 'block';
                    }} />
                    <div style={{ fontSize: '4rem', marginBottom: '1rem', display: 'none' }}>🏠</div>
                    <h3>Dashboard not configured</h3>
                    <p className="text-muted">Personalize your home by adding widgets to your dashboard.</p>
                    <button className="btn btn-primary mt-4" onClick={() => navigate('/dashboard/new')}>
                      Create Your First Dashboard
                    </button>
                  </div>
                )}

                {currentDashboard && !loading && (
                  <div className="dashboard-columns">
                    {currentDashboard.boxes && currentDashboard.boxes.map((column, colIndex) => {
                      const columnClass = `col-lg-${12 / currentDashboard.boxes.length}`;
                      return (
                        <div key={colIndex} className={`dashboard-column ${columnClass}`}>
                          {column.map((box, i) => renderBox(box, colIndex, i))}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
