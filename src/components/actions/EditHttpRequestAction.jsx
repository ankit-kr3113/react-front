import React, { useState, useContext } from 'react';
import { AppContext } from '../../context/AppContext.jsx';

const METHODS = ['post', 'get', 'put', 'patch', 'delete'];

export default function EditHttpRequestAction({ action, onUpdate }) {
  const { state } = useContext(AppContext);
  const [testing, setTesting] = useState(false);
  const [testResponse, setTestResponse] = useState(null);
  const [error, setError] = useState(null);

  const handleTest = async () => {
    setTesting(true);
    setTestResponse(null);
    setError(null);
    try {
      // Format headers for backend (array of {key, value} -> object)
      const headers = {};
      (action.headers || []).forEach(h => {
        if (h.key) headers[h.key] = h.value;
      });

      const res = await state.httpClient.post('/api/v1/http/request', {
        method: action.method || 'get',
        url: action.url || '',
        headers,
        body: action.body
      });
      setTestResponse(res);
    } catch (e) {
      console.error('HTTP Test failed', e);
      setError(e.response?.data?.message || e.toString());
    } finally {
      setTesting(false);
    }
  };

  const addHeader = () => {
    const headers = [...(action.headers || []), { key: '', value: '' }];
    onUpdate({ headers });
  };

  const updateHeader = (index, key, value) => {
    const headers = [...(action.headers || [])];
    headers[index] = { key, value };
    onUpdate({ headers });
  };

  const removeHeader = (index) => {
    const headers = (action.headers || []).filter((_, i) => i !== index);
    onUpdate({ headers });
  };

  return (
    <div className="action-config mt-3">
      <div className="grid-2 gap-3 mb-3">
        <div className="form-group">
          <label className="form-label small text-muted">Method</label>
          <select 
            className="form-control glass-input"
            value={action.method || 'get'}
            onChange={e => onUpdate({ method: e.target.value })}
          >
            {METHODS.map(m => <option key={m} value={m}>{m.toUpperCase()}</option>)}
          </select>
        </div>
        <div className="form-group">
          <label className="form-label small text-muted">URL</label>
          <input 
            type="text" 
            className="form-control glass-input"
            value={action.url || ''}
            onChange={e => onUpdate({ url: e.target.value })}
            placeholder="https://api.example.com/data"
          />
        </div>
      </div>

      <div className="form-group mb-3">
        <label className="form-label small text-muted d-flex justify-between align-center">
          Headers
          <button type="button" className="btn btn-xs btn-outline" onClick={addHeader}>+ Add</button>
        </label>
        {(action.headers || []).length === 0 && <div className="small text-muted mb-2">No headers configured.</div>}
        {(action.headers || []).map((h, i) => (
          <div key={i} className="d-flex gap-2 mb-2">
            <input 
              type="text" 
              className="form-control glass-input form-control-sm" 
              placeholder="Key" 
              value={h.key} 
              onChange={e => updateHeader(i, e.target.value, h.value)} 
            />
            <input 
              type="text" 
              className="form-control glass-input form-control-sm" 
              placeholder="Value" 
              value={h.value} 
              onChange={e => updateHeader(i, h.key, e.target.value)} 
            />
            <button type="button" className="btn btn-icon btn-xs btn-outline-danger" onClick={() => removeHeader(i)}>×</button>
          </div>
        ))}
      </div>

      {(action.method === 'post' || action.method === 'put' || action.method === 'patch') && (
        <div className="form-group mb-4">
          <label className="form-label small text-muted">Body (JSON)</label>
          <textarea 
            className="form-control glass-input font-monospace" 
            rows="3"
            value={action.body || ''}
            onChange={e => onUpdate({ body: e.target.value })}
            placeholder='{"key": "value"}'
          />
        </div>
      )}

      <div className="mt-4 border-top border-white-10 pt-4">
        <button 
          type="button" 
          className={`btn btn-outline-primary btn-sm ${testing ? 'loading' : ''}`}
          onClick={handleTest}
          disabled={testing || !action.url}
        >
          {testing ? 'Testing...' : 'Test Request'}
        </button>

        {testResponse && (
          <div className="mt-3 p-3 rounded bg-white-5 border border-success-20 small">
            <div className="text-success font-weight-bold mb-2">Response:</div>
            <pre className="m-0 text-white-70" style={{ maxHeight: '200px', overflow: 'auto' }}>
              {JSON.stringify(testResponse.data, null, 2)}
            </pre>
          </div>
        )}

        {error && (
          <div className="mt-3 p-3 rounded bg-danger-soft border border-danger-20 small text-danger">
            Test failed: {error}
          </div>
        )}
      </div>
    </div>
  );
}
