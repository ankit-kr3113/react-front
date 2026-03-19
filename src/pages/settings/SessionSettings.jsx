import React, { useState, useEffect, useContext } from 'react';
import { AppContext } from '../../context/AppContext.jsx';
import { parseUserAgent } from '../../utils/userAgentParser';
import dayjs from 'dayjs';

export default function SessionSettings() {
  const { state } = useContext(AppContext);
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchSessions = async () => {
    try {
      setLoading(true);
      const res = await state.httpClient.get('/api/v1/session');
      setSessions(res);
    } catch (e) {
      console.error('Failed to fetch sessions', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSessions();
  }, [state.httpClient]);

  const revokeSession = async (id) => {
    if (!window.confirm('Are you sure you want to revoke this session?')) return;
    try {
      await state.httpClient.post(`/api/v1/session/${id}/revoke`);
      fetchSessions();
    } catch (e) {
      console.error('Failed to revoke session', e);
    }
  };

  if (loading) return <div className="spinner-wrapper"><div className="spinner"></div></div>;

  return (
    <div className="animate-fade-in">
      <div className="d-flex justify-between align-center mb-4">
        <h3 className="m-0" style={{ fontWeight: 600 }}>Active Sessions</h3>
        <span className="badge bg-primary-soft text-primary px-3 py-1 rounded-pill">
          {sessions.length} Active
        </span>
      </div>

      <div className="table-wrapper glass-table">
        <table className="table">
          <thead>
            <tr>
              <th>Device / Browser</th>
              <th>Location / IP</th>
              <th>Last Seen</th>
              <th className="text-right">Action</th>
            </tr>
          </thead>
          <tbody>
            {sessions.map(s => {
              const ua = parseUserAgent(s.useragent);
              let icon = '🌐';
              if (ua.isMobile) icon = '📱';
              else if (ua.isTablet) icon = '📟';
              else if (ua.isDesktop) icon = '💻';

              return (
                <tr key={s.id}>
                  <td>
                    <div className="d-flex align-center gap-3">
                      <span style={{ fontSize: '1.5rem' }}>{icon}</span>
                      <div>
                        <div style={{ fontWeight: 500 }}>{ua.browser} on {ua.os}</div>
                        <div className="small text-muted opacity-60 text-truncate" style={{ maxWidth: '250px' }}>
                          {s.useragent || 'Unknown Device'}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td>
                    <div className="small">{s.last_ip || 'Unknown IP'}</div>
                    <div className="small text-muted">Direct Connection</div>
                  </td>
                  <td>
                    <div className="small">{dayjs(s.created_at).format('MMM D, YYYY HH:mm')}</div>
                    <div className="small text-muted">{dayjs(s.created_at).fromNow()}</div>
                  </td>
                  <td className="text-right">
                    <button 
                      className="btn btn-sm btn-icon glass-card text-danger" 
                      onClick={() => revokeSession(s.id)}
                      title="Revoke Session"
                    >
                      🗑️
                    </button>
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
          Revoking a session will immediately log out the device. Use this if you suspect unauthorized access.
        </p>
      </div>
    </div>
  );
}
