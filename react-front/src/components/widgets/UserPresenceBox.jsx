import React, { useState, useEffect, useContext } from 'react';
import { AppContext } from '../../context/AppContext.jsx';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';

dayjs.extend(relativeTime);

export default function UserPresenceBox({ box }) {
  const { state } = useContext(AppContext);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    const fetchUsers = async () => {
      try {
        const res = await state.httpClient.get('/api/v1/user', {
          fields: 'firstname,lastname,role,selector,picture,current_house_id,last_house_changed'
        });
        if (mounted) {
          setUsers(res);
          setLoading(false);
        }
      } catch (e) {
        console.error(e);
        if (mounted) setLoading(false);
      }
    };
    fetchUsers();
    return () => { mounted = false; };
  }, [state.httpClient]);

  if (loading) {
    return (
      <div className="card glass-card mb-4" style={{ minHeight: '120px' }}>
        <div className="card-body d-flex align-items-center justify-content-center">
          <div className="spinner"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="card glass-card mb-4">
      <div className="card-header border-0">
        <h3 className="card-title m-0">Presence</h3>
      </div>
      <div className="card-body">
        <div className="d-flex flex-wrap gap-3">
          {users.map(u => (
            <div key={u.selector} className="text-center">
              <div 
                className="avatar avatar-md rounded-circle mx-auto mb-2" 
                style={{ 
                  backgroundImage: u.picture ? `url(${u.picture})` : 'none', 
                  backgroundColor: 'var(--primary)',
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'center',
                  opacity: u.current_house_id ? 1 : 0.5,
                  border: u.current_house_id ? '2px solid var(--success)' : '2px solid transparent'
                }}
              >
                {!u.picture && u.firstname[0]}
              </div>
              <div className="small fw-semibold">{u.firstname}</div>
              <div className="small mt-1" style={{ fontSize: '0.75rem' }}>
                {u.current_house_id ? (
                  <span className="badge bg-success text-white px-2 py-1">At Home</span>
                ) : (
                  u.last_house_changed ? (
                    <span className="badge bg-danger text-white px-2 py-1">Left {dayjs(u.last_house_changed).fromNow()}</span>
                  ) : (
                    <span className="badge bg-dark text-white px-2 py-1">Never seen</span>
                  )
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
