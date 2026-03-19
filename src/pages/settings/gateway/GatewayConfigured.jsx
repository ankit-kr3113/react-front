import React, { useState, useEffect, useContext, useCallback } from 'react';
import { AppContext } from '../../../context/AppContext.jsx';

export default function GatewayConfigured({ gatewayStatus, instanceKeys, onDisconnect }) {
  const { state } = useContext(AppContext);
  const [usersKeys, setUsersKeys] = useState([]);
  const [savingKeys, setSavingKeys] = useState(false);
  const [keysError, setKeysError] = useState(null);

  const fetchKeys = useCallback(async () => {
    try {
      const keys = await state.httpClient.get('/api/v1/gateway/key');
      setUsersKeys(keys || []);
    } catch (e) {
      console.error('Failed to fetch gateway keys', e);
    }
  }, [state.httpClient]);

  useEffect(() => {
    fetchKeys();
  }, [fetchKeys]);

  const toggleUserKey = async (index, accepted) => {
    const newKeys = usersKeys.map((k, i) => i === index ? { ...k, accepted } : k);
    setUsersKeys(newKeys);
    setSavingKeys(true);
    setKeysError(null);
    try {
      await state.httpClient.patch('/api/v1/gateway/key', newKeys);
    } catch (e) {
      console.error('Failed to update gateway keys', e);
      setKeysError('Failed to update user access. Please try again.');
      // Revert on error
      setUsersKeys(usersKeys);
    } finally {
      setSavingKeys(false);
    }
  };

  return (
    <div className="animate-fade-in">
      <div className="card glass-card border-0 shadow-lg p-4 mb-4">
        <div className="d-flex justify-between align-center mb-4">
          <div className="d-flex align-center gap-3">
            <div className="status-indicator-dot bg-success animate-pulse"></div>
            <h4 className="m-0" style={{ fontWeight: 600 }}>Gladys Plus Active</h4>
          </div>
          <button className="btn btn-outline-danger btn-sm rounded-pill px-3" onClick={onDisconnect}>
            Disconnect
          </button>
        </div>

        <div className="alert bg-success-soft text-success border-0 rounded-4 p-3 mb-4 d-flex align-center gap-2">
            <span>✅</span> Your instance is securely connected to Gladys Plus.
        </div>

        <div className="row g-4">
            <div className="col-md-6">
                <div className="form-group mb-3">
                    <label className="text-uppercase small text-muted mb-2 d-block">Instance RSA Fingerprint</label>
                    <code className="d-block bg-white-05 p-3 rounded-3 small text-truncate border border-white-05">
                        {instanceKeys?.rsa_fingerprint || 'N/A'}
                    </code>
                </div>
            </div>
            <div className="col-md-6">
                <div className="form-group mb-3">
                    <label className="text-uppercase small text-muted mb-2 d-block">Instance ECDSA Fingerprint</label>
                    <code className="d-block bg-white-05 p-3 rounded-3 small text-truncate border border-white-05">
                        {instanceKeys?.ecdsa_fingerprint || 'N/A'}
                    </code>
                </div>
            </div>
        </div>
      </div>

      {/* Remote Users Key Management */}
      <div className="card glass-card border-0 shadow-lg p-4 mb-4">
        <div className="d-flex justify-between align-center mb-3">
          <h5 className="m-0 d-flex align-center gap-2">
            <span>👥</span> Remote Users
          </h5>
          {savingKeys && <span className="badge bg-primary-soft text-primary">Saving...</span>}
        </div>
        <p className="small text-muted mb-3">
          To keep your local instance secure, manually grant access to each remote user below.
        </p>
        {keysError && (
          <div className="alert alert-danger py-2 mb-3">{keysError}</div>
        )}
        {usersKeys.length === 0 ? (
          <p className="text-muted text-center py-3">No remote users found.</p>
        ) : (
          <div className="d-flex flex-column gap-2">
            {usersKeys.map((userKey, i) => (
              <div key={i} className="d-flex justify-between align-center p-3 rounded-xl bg-dark-soft border border-white-5">
                <div>
                  <div className="font-weight-medium">{userKey.name || `User ${i + 1}`}</div>
                  <div className="small text-muted text-truncate" style={{ maxWidth: '280px' }}>
                    RSA: {userKey.rsa_fingerprint || 'N/A'}
                  </div>
                </div>
                <div className="d-flex align-center gap-2">
                  <span className={`badge rounded-pill px-2 ${userKey.accepted ? 'bg-success-soft text-success' : 'bg-warning-soft text-warning'}`}>
                    {userKey.accepted ? 'Accepted' : 'Pending'}
                  </span>
                  <label className="toggle-switch m-0">
                    <input
                      type="checkbox"
                      checked={!!userKey.accepted}
                      onChange={e => toggleUserKey(i, e.target.checked)}
                      disabled={savingKeys}
                    />
                    <span className="toggle-slider"></span>
                  </label>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
