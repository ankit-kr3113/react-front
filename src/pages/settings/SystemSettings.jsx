import React, { useState, useEffect, useContext, useCallback } from 'react';
import { AppContext } from '../../context/AppContext.jsx';
import dayjs from 'dayjs';

const timezones = [
    { offset: '-11:00', label: '(GMT-11:00) Niue', value: 'Pacific/Niue' },
    { offset: '-08:00', label: '(GMT-08:00) Pacific Time', value: 'America/Los_Angeles' },
    { offset: '+00:00', label: '(GMT+00:00) London', value: 'Europe/London' },
    { offset: '+01:00', label: '(GMT+01:00) Paris', value: 'Europe/Paris' },
    { offset: '+05:30', label: '(GMT+05:30) India Standard Time', value: 'Asia/Kolkata' },
];

export default function SystemSettings() {
  const { state } = useContext(AppContext);
  const [sysInfo, setSysInfo] = useState(null);
  const [diskInfo, setDiskInfo] = useState(null);
  const [containers, setContainers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [vacuuming, setVacuuming] = useState(false);
  const [vacuumFinished, setVacuumFinished] = useState(null);
  const [upgrading, setUpgrading] = useState(false);
  const [pingOk, setPingOk] = useState(null);

  // Configuration Variables
  const [timezone, setTimezone] = useState('');
  const [deviceHistoryDays, setDeviceHistoryDays] = useState(0);
  const [batteryThreshold, setBatteryThreshold] = useState(10);
  const [batteryWarningEnabled, setBatteryWarningEnabled] = useState(false);
  const [stateExpiryDays, setStateExpiryDays] = useState(0);
  
  // DuckDB
  const [duckDbState, setDuckDbState] = useState(null);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const [
        info, disk, conts, tzVar, 
        histVar, batThreshVar, batWarnVar, expiryVar, duckDb
      ] = await Promise.all([
        state.httpClient.get('/api/v1/system/info').catch(() => ({ gladys_version: 'Unknown', nodejs_version: 'Unknown', platform: 'Unknown', total_memory: 0 })),
        state.httpClient.get('/api/v1/system/disk').catch(() => null),
        state.httpClient.get('/api/v1/system/container').catch(() => []),
        state.httpClient.get('/api/v1/variable/TIMEZONE').catch(() => ({ value: 'UTC' })),
        state.httpClient.get('/api/v1/variable/DEVICE_STATE_HISTORY_IN_DAYS').catch(() => ({ value: '0' })),
        state.httpClient.get('/api/v1/variable/BATTERY_LEVEL_UNDER_WARNING_THRESHOLD').catch(() => ({ value: '10' })),
        state.httpClient.get('/api/v1/variable/BATTERY_LEVEL_UNDER_WARNING_ENABLED').catch(() => ({ value: 'false' })),
        state.httpClient.get('/api/v1/variable/TIME_BEFORE_STATE_EXPIRY_IN_DAYS').catch(() => ({ value: '0' })),
        state.httpClient.get('/api/v1/device/duckdb_migration_state').catch(() => null)
      ]);

      setSysInfo(info);
      setDiskInfo(disk);
      setContainers(conts || []);
      setTimezone(tzVar.value);
      setDeviceHistoryDays(parseInt(histVar.value, 10) || 0);
      setBatteryThreshold(parseInt(batThreshVar.value, 10) || 10);
      setBatteryWarningEnabled(batWarnVar.value === 'true' || batWarnVar.value === true);
      setStateExpiryDays(parseInt(expiryVar.value, 10) || 0);
      setDuckDbState(duckDb);
    } catch (e) {
      console.error('Critical failure fetching system data', e);
    } finally {
      setLoading(false);
    }
  }, [state.httpClient]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const saveVariable = async (key, value) => {
    try {
      await state.httpClient.post(`/api/v1/variable/${key}`, { value: value.toString() });
    } catch (e) {
      console.error(`Failed to update ${key}`, e);
    }
  };

  const handleTimezoneChange = async (e) => {
    const newTz = e.target.value;
    setTimezone(newTz);
    await saveVariable('TIMEZONE', newTz);
  };

  const vacuumDatabase = async () => {
    setVacuuming(true);
    setVacuumFinished(null);
    try {
      const res = await state.httpClient.post('/api/v1/system/vacuum');
      setVacuumFinished(res);
    } catch (e) {
      console.error('Vacuum failed', e);
    } finally {
      setVacuuming(false);
    }
  };

  const pingSystem = async () => {
    try {
      await state.httpClient.get('/api/v1/ping');
      setPingOk(true);
    } catch (e) {
      setPingOk(false);
    }
    setTimeout(() => setPingOk(null), 3000);
  };

  const checkForUpdates = async () => {
    try {
      await state.httpClient.post('/api/v1/gateway/refresh-latest-gladys-version');
      const info = await state.httpClient.get('/api/v1/system/info');
      setSysInfo(info);
    } catch (e) {
      console.error('Update check failed', e);
    }
  };

  const upgradeSystem = async () => {
    setUpgrading(true);
    try {
      await state.httpClient.post('/api/v1/system/upgrade');
    } catch (e) {
      console.error('Upgrade failed', e);
      setUpgrading(false);
    }
  };

  const migrateToDuckDb = async () => {
    try {
      await state.httpClient.post('/api/v1/device/migrate_from_sqlite_to_duckdb');
      setDuckDbState({ status: 'in-progress' });
    } catch (e) {
      console.error('DuckDB migration failed', e);
    }
  };

  const purgeSqlite = async () => {
    if (window.confirm("Are you sure you want to purge old SQLite states? This is irreversible.")) {
      try {
        await state.httpClient.post('/api/v1/device/purge_all_sqlite_state');
      } catch (e) {
        console.error('Purge failed', e);
      }
    }
  };

  if (loading) return <div className="spinner-wrapper"><div className="spinner"></div></div>;

  return (
    <div className="animate-fade-in">
      <div className="d-flex justify-between align-center mb-4">
        <h3 className="m-0" style={{ fontWeight: 600 }}>System Management</h3>
        <div className="d-flex gap-2">
            {sysInfo && sysInfo.new_release_available && (
                <button className={`btn btn-warning rounded-pill px-4 ${upgrading ? 'loading' : ''}`} onClick={upgradeSystem}>
                    Update to {sysInfo.new_release_version}
                </button>
            )}
            <button className="btn btn-outline-primary rounded-pill px-4" onClick={checkForUpdates}>
                Check for Updates
            </button>
            <button 
              className="btn btn-outline-secondary rounded-pill px-4"
              onClick={pingSystem}
            >
              {pingOk === true ? '✅ Online' : pingOk === false ? '❌ Offline' : 'Ping'}
            </button>
        </div>
      </div>

      <div className="row g-4">
        {/* Info Cards */}
        <div className="col-md-8">
            <div className="row g-3 mb-4">
                {[
                    { label: 'Gladys', value: sysInfo?.gladys_version, icon: '🚀' },
                    { label: 'Node', value: sysInfo?.nodejs_version, icon: '🟢' },
                    { label: 'Platform', value: sysInfo?.platform, icon: '💻' },
                    { label: 'Memory', value: `${((sysInfo?.total_memory || 0) / (1024 ** 3)).toFixed(1)} GB`, icon: '🧠' },
                    { label: 'Disk Used', value: diskInfo ? `${((diskInfo.used || 0) / (1024 ** 3)).toFixed(1)} GB` : 'N/A', icon: '💾' },
                    { label: 'Disk Free', value: diskInfo ? `${((diskInfo.available || 0) / (1024 ** 3)).toFixed(1)} GB` : 'N/A', icon: '📀' }
                ].map((item, i) => (
                    <div key={i} className="col-6 col-sm-3">
                        <div className="card glass-card border-0 p-3 h-100 text-center hover-lift">
                            <span style={{ fontSize: '1.2rem' }} className="mb-1">{item.icon}</span>
                            <div className="small text-muted text-uppercase tracking-wider" style={{ fontSize: '0.65rem' }}>{item.label}</div>
                            <div style={{ fontWeight: 600 }}>{item.value}</div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Containers */}
            <div className="card glass-card border-0 shadow-lg mb-4 h-100">
                <div className="card-header bg-white-05 border-bottom border-white-10 p-3 d-flex justify-between align-center">
                    <h5 className="m-0 d-flex align-center gap-2">
                        <span>📦</span> Docker Containers
                    </h5>
                    <span className="badge bg-white-10 rounded-pill">{containers.length}</span>
                </div>
                <div className="card-body p-0 overflow-auto" style={{ maxHeight: '250px' }}>
                    <table className="table glass-table m-0 border-0">
                        <thead className="bg-white-05">
                            <tr>
                                <th className="border-0 small text-muted text-uppercase italic">Name</th>
                                <th className="border-0 small text-muted text-uppercase italic">Status</th>
                                <th className="border-0 small text-muted text-uppercase italic text-right">Created</th>
                            </tr>
                        </thead>
                        <tbody>
                            {containers.map((c, i) => (
                                <tr key={i} className="border-bottom border-white-05">
                                    <td className="py-3 font-weight-medium">{c.name}</td>
                                    <td>
                                        <span className={`badge rounded-pill px-3 ${c.state === 'running' ? 'bg-success-soft text-success' : 'bg-danger-soft text-danger'}`}>
                                            {c.state}
                                        </span>
                                    </td>
                                    <td className="text-right small opacity-60">
                                        {dayjs(c.created_at).format('MMM D, YYYY')}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* General Configurations */}
            <div className="card glass-card border-0 shadow-lg mb-4">
              <div className="card-header bg-white-05 border-bottom border-white-10 p-3">
                  <h5 className="m-0 d-flex align-center gap-2"><span>⚙️</span> General Config</h5>
              </div>
              <div className="card-body p-4">
                <div className="row g-4">
                  <div className="col-md-6">
                    <label className="form-label small text-muted text-uppercase">Timezone</label>
                    <select className="form-select glass-input w-100" value={timezone} onChange={handleTimezoneChange}>
                        {timezones.map(tz => (
                            <option key={tz.value} value={tz.value}>{tz.label}</option>
                        ))}
                    </select>
                  </div>
                  <div className="col-md-6">
                    <label className="form-label small text-muted text-uppercase">Keep Device History (Days)</label>
                    <input type="number" className="form-control glass-input" value={deviceHistoryDays} 
                           onChange={e => setDeviceHistoryDays(e.target.value)} 
                           onBlur={() => saveVariable('DEVICE_STATE_HISTORY_IN_DAYS', deviceHistoryDays)} />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label small text-muted text-uppercase">State Expiry (Days)</label>
                    <input type="number" className="form-control glass-input" value={stateExpiryDays} 
                           onChange={e => setStateExpiryDays(e.target.value)}
                           onBlur={() => saveVariable('TIME_BEFORE_STATE_EXPIRY_IN_DAYS', stateExpiryDays)} />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label d-block small text-muted text-uppercase">Low Battery Warning</label>
                    <div className="d-flex align-items-center gap-3">
                      <label className="toggle-switch m-0">
                        <input type="checkbox" checked={batteryWarningEnabled} 
                               onChange={e => {
                                 setBatteryWarningEnabled(e.target.checked);
                                 saveVariable('BATTERY_LEVEL_UNDER_WARNING_ENABLED', e.target.checked);
                               }} />
                        <span className="toggle-slider"></span>
                      </label>
                      <input type="number" className="form-control glass-input w-50" placeholder="Threshold %" 
                             value={batteryThreshold} disabled={!batteryWarningEnabled}
                             onChange={e => setBatteryThreshold(e.target.value)}
                             onBlur={() => saveVariable('BATTERY_LEVEL_UNDER_WARNING_THRESHOLD', batteryThreshold)} />
                    </div>
                  </div>
                </div>
              </div>
            </div>
        </div>

        {/* Right Sidebar - Operations */}
        <div className="col-md-4">
            
            {/* Database Engine */}
            <div className="card glass-card border-0 shadow-lg mb-4">
              <div className="card-header bg-white-05 border-bottom border-white-10 p-3">
                  <h5 className="m-0 d-flex align-center gap-2"><span>🗄️</span> Database Engine</h5>
              </div>
              <div className="card-body p-3">
                 <p className="small text-muted mb-3">
                    Gladys uses SQLite by default, but you can configure DuckDB for massive performance gains on device histories.
                 </p>
                 {duckDbState && duckDbState.status === 'in-progress' ? (
                    <div className="alert alert-warning small">Migration in progress ({duckDbState.progress_migrated} / {duckDbState.progress_total})</div>
                 ) : (
                    <button className="btn btn-outline-primary w-100 rounded-pill mb-3" onClick={migrateToDuckDb}>
                      Migrate to DuckDB
                    </button>
                 )}
                 <button className="btn btn-outline-danger w-100 rounded-pill mb-3" onClick={purgeSqlite}>
                    Purge old SQLite states
                 </button>
                 <hr className="border-white-10" />
                 <button className={`btn btn-outline-info w-100 rounded-pill ${vacuuming ? 'loading' : ''}`} onClick={vacuumDatabase} disabled={vacuuming}>
                    Vacuum Database
                 </button>
                 {vacuumFinished && (
                    <div className="mt-2 text-center text-success small">Took {(vacuumFinished.duration / 1000).toFixed(2)}s</div>
                 )}
              </div>
            </div>

            <div className="card glass-card border-0 shadow-lg bg-danger-soft p-4 border-danger-10">
                <h5 className="mb-3 d-flex align-center gap-2 text-danger">
                    <span>⚠️</span> Danger Zone
                </h5>
                <p className="small text-muted mb-4">
                    Actions here are irreversible. Please proceed with caution.
                </p>
                <button className="btn btn-outline-danger w-100 rounded-pill mb-3">
                    Restart Gladys
                </button>
                <button className="btn btn-danger w-100 rounded-pill shadow-danger">
                    Shut Down System
                </button>
            </div>
        </div>
      </div>
    </div>
  );
}
