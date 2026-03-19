import React, { useState, useEffect, useContext, useCallback, useRef } from 'react';
import { AppContext } from '../../context/AppContext.jsx';
import dayjs from 'dayjs';

export default function BackupSettings() {
  const { state } = useContext(AppContext);
  const [backups, setBackups] = useState([]);
  const [gatewayStatus, setGatewayStatus] = useState(null);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState(null);

  // Restore state
  const [restoreInProgress, setRestoreInProgress] = useState(false);
  const [restoreErrored, setRestoreErrored] = useState(false);
  const [gladysRestarting, setGladysRestarting] = useState(false);
  const [restoreLoading, setRestoreLoading] = useState(null); // backup file_url being restored
  const pollTimerRef = useRef(null);

  const fetchBackups = useCallback(async () => {
    try {
      setLoading(true);
      const [status, backupList, restoreStatus] = await Promise.all([
        state.httpClient.get('/api/v1/gateway/status'),
        state.httpClient.get('/api/v1/gateway/backup'),
        state.httpClient.get('/api/v1/gateway/backup/restore/status').catch(() => null)
      ]);
      setGatewayStatus(status);
      setBackups(backupList);
      if (restoreStatus) {
        setRestoreInProgress(restoreStatus.restore_in_progress || false);
        setRestoreErrored(restoreStatus.restore_errored || false);
      }
    } catch (e) {
      console.error('Failed to fetch backups', e);
      setError('Failed to load backup data.');
    } finally {
      setLoading(false);
    }
  }, [state.httpClient]);

  useEffect(() => {
    fetchBackups();
    return () => {
      if (pollTimerRef.current) clearTimeout(pollTimerRef.current);
    };
  }, [fetchBackups]);

  const createBackup = async () => {
    setCreating(true);
    try {
      await state.httpClient.post('/api/v1/gateway/backup');
      alert('Backup started! It will appear in the list once finished.');
      fetchBackups();
    } catch (e) {
      console.error('Backup creation failed', e);
    } finally {
      setCreating(false);
    }
  };

  const waitForRestoreToFinish = useCallback(async () => {
    try {
      const restoreStatus = await state.httpClient.get('/api/v1/gateway/backup/restore/status');
      if (restoreStatus.restore_in_progress) {
        pollTimerRef.current = setTimeout(() => waitForRestoreToFinish(), 2000);
      } else if (restoreStatus.restore_errored) {
        setRestoreInProgress(false);
        setRestoreErrored(true);
        setGladysRestarting(false);
        setRestoreLoading(null);
      } else {
        // Success → redirect to dashboard
        window.location = '/dashboard';
      }
    } catch (e) {
      // Network error means Gladys is restarting
      if (e.message === 'Network Error' || e.code === 'ERR_NETWORK') {
        setGladysRestarting(true);
      }
      pollTimerRef.current = setTimeout(() => waitForRestoreToFinish(), 2000);
    }
  }, [state.httpClient]);

  const restoreBackup = async (fileUrl) => {
    if (!window.confirm('Are you sure you want to restore this backup? This will overwrite your current data.')) return;
    setRestoreLoading(fileUrl);
    setRestoreErrored(false);
    try {
      await state.httpClient.post('/api/v1/gateway/backup/restore', { file_url: fileUrl });
      setRestoreInProgress(true);
      waitForRestoreToFinish();
    } catch (e) {
      console.error('Restore failed', e);
      setRestoreErrored(true);
      setRestoreLoading(null);
    }
  };

  if (loading) return <div className="spinner-wrapper"><div className="spinner"></div></div>;

  if (!gatewayStatus?.configured) {
    return (
      <div className="animate-fade-in text-center py-5">
        <div className="mb-4" style={{ fontSize: '3rem' }}>🔒</div>
        <h4>Gladys Plus Required</h4>
        <p className="text-muted mb-4">You need to be connected to Gladys Plus to use cloud backups.</p>
        <button className="btn btn-primary rounded-pill px-4">Connect to Gladys Plus</button>
      </div>
    );
  }

  if (restoreInProgress || gladysRestarting) {
    return (
      <div className="animate-fade-in text-center py-5">
        <div className="mb-4" style={{ fontSize: '3rem' }}>⏳</div>
        <h4>{gladysRestarting ? 'Gladys is restarting...' : 'Restore in progress...'}</h4>
        <p className="text-muted">Please wait. Do not close this window.</p>
        <div className="spinner mx-auto mt-3"></div>
        {restoreErrored && (
          <div className="alert alert-danger mt-4">
            An error occurred during restore. Please try again.
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="animate-fade-in">
      <div className="d-flex justify-between align-center mb-4">
        <h3 className="m-0" style={{ fontWeight: 600 }}>Cloud Backups</h3>
        <button 
            className={`btn btn-success rounded-pill px-4 shadow-success ${creating ? 'loading' : ''}`}
            onClick={createBackup}
            disabled={creating}
        >
          Backup Now
        </button>
      </div>

      {restoreErrored && (
        <div className="alert alert-danger mb-4">
          The restore failed. Please try again or contact support.
        </div>
      )}

      {error && (
        <div className="alert alert-warning mb-4">{error}</div>
      )}

      <div className="p-4 glass-card border-0 mb-4 bg-primary-soft">
        <p className="m-0 small text-primary">
          Backups are end-to-end encrypted. Only you have the key to decrypt them.
          Backups are stored securely in the Gladys Plus cloud.
        </p>
      </div>

      <div className="table-wrapper glass-table">
        <table className="table">
          <thead>
            <tr>
              <th>Date</th>
              <th>Size</th>
              <th className="text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {backups.length === 0 ? (
                <tr>
                    <td colSpan="3" className="text-center py-5 text-muted">No backups found yet.</td>
                </tr>
            ) : (
                backups.map((b, i) => (
                    <tr key={i}>
                        <td className="font-weight-medium">
                            {dayjs(b.created_at).format('MMM D, YYYY - HH:mm')}
                        </td>
                        <td className="text-muted">
                            {(b.size / (1024 * 1024)).toFixed(2)} MB
                        </td>
                        <td className="text-right">
                            <button 
                              className={`btn btn-sm btn-outline-primary rounded-pill px-3 ${restoreLoading === b.file_url ? 'loading' : ''}`}
                              onClick={() => restoreBackup(b.file_url)}
                              disabled={!!restoreLoading}
                            >
                                Restore
                            </button>
                        </td>
                    </tr>
                ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
