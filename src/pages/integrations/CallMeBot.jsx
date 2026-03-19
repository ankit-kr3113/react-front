import React, { useState, useEffect, useContext, useCallback } from 'react';
import { Routes, Route, Link, useLocation } from 'react-router-dom';
import { AppContext } from '../../context/AppContext.jsx';

const SERVICES = [
  { id: 'telegram', label: 'Telegram', emoji: '✈️' },
  { id: 'whatsapp', label: 'WhatsApp', emoji: '💬' },
  { id: 'signal', label: 'Signal', emoji: '🔔' }
];

function CallMeBotSetup() {
  const { state } = useContext(AppContext);

  const [apiKey, setApiKey] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [messagingService, setMessagingService] = useState('telegram');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState(null);

  const fetchConfig = useCallback(async () => {
    setLoading(true);
    try {
      const [apiKeyRes, serviceRes, phoneRes] = await Promise.all([
        state.httpClient.get('/api/v1/service/callmebot/variable/CALLMEBOT_API_KEY').catch(() => ({ value: '' })),
        state.httpClient.get('/api/v1/service/callmebot/variable/CALLMEBOT_MESSAGING_SERVICE').catch(() => ({ value: 'telegram' })),
        state.httpClient.get('/api/v1/service/callmebot/variable/CALLMEBOT_PHONE_NUMBER').catch(() => ({ value: '' }))
      ]);
      setApiKey(apiKeyRes.value || '');
      setMessagingService(serviceRes.value || 'telegram');
      setPhoneNumber(phoneRes.value || '');
    } catch (e) {
      console.error('Failed to fetch CallMeBot config', e);
    } finally {
      setLoading(false);
    }
  }, [state.httpClient]);

  useEffect(() => {
    fetchConfig();
  }, [fetchConfig]);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await Promise.all([
        state.httpClient.post('/api/v1/service/callmebot/variable/CALLMEBOT_API_KEY', { value: apiKey }),
        state.httpClient.post('/api/v1/service/callmebot/variable/CALLMEBOT_MESSAGING_SERVICE', { value: messagingService }),
        state.httpClient.post('/api/v1/service/callmebot/variable/CALLMEBOT_PHONE_NUMBER', { value: phoneNumber })
      ]);
      setStatus({ type: 'success', message: 'CallMeBot configuration saved! You can now use it in Scenes.' });
      setTimeout(() => setStatus(null), 4000);
    } catch (e) {
      console.error('Failed to save CallMeBot config', e);
      setStatus({ type: 'danger', message: 'Failed to save configuration. Please try again.' });
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="spinner-wrapper"><div className="spinner"></div></div>;

  return (
    <div className="card glass-card animate-fade-in">
      <div className="card-header p-4">
        <h3 className="card-title m-0">CallMeBot Setup</h3>
      </div>
      <div className="card-body p-4">
        <p className="text-muted mb-4">
          Configure CallMeBot to send notifications via Telegram, WhatsApp, or Signal.
          Get your API key from <a href="https://www.callmebot.com/" target="_blank" rel="noopener noreferrer" className="text-primary">callmebot.com</a>.
        </p>

        {status && (
          <div className={`alert alert-${status.type} border-0 mb-4 animate-slide-in`}>
            {status.message}
          </div>
        )}

        <form onSubmit={handleSave}>
          <div className="form-group mb-4">
            <label className="form-label small text-muted text-uppercase">Messaging Service</label>
            <div className="d-flex gap-3 flex-wrap">
              {SERVICES.map(svc => (
                <label
                  key={svc.id}
                  className={`d-flex align-center gap-2 p-3 rounded-xl cursor-pointer border transition-all ${messagingService === svc.id ? 'border-primary bg-primary-soft text-primary' : 'border-white-10 bg-white-05 text-muted'}`}
                  style={{ cursor: 'pointer', minWidth: '130px' }}
                >
                  <input
                    type="radio"
                    name="messagingService"
                    value={svc.id}
                    checked={messagingService === svc.id}
                    onChange={e => setMessagingService(e.target.value)}
                    style={{ display: 'none' }}
                  />
                  <span>{svc.emoji}</span>
                  <span style={{ fontWeight: 600 }}>{svc.label}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="form-group mb-4">
            <label className="form-label small text-muted text-uppercase">Phone Number</label>
            <input
              type="text"
              className="form-control glass-input"
              value={phoneNumber}
              onChange={e => setPhoneNumber(e.target.value)}
              placeholder="+1234567890"
              required
            />
            <small className="text-muted">Include country code (e.g. +1 for US).</small>
          </div>

          <div className="form-group mb-5">
            <label className="form-label small text-muted text-uppercase">CallMeBot API Key</label>
            <input
              type="password"
              className="form-control glass-input font-monospace"
              value={apiKey}
              onChange={e => setApiKey(e.target.value)}
              placeholder="Enter your API Key"
              required
            />
          </div>

          <button
            type="submit"
            className={`btn btn-primary rounded-pill px-4 shadow-primary ${saving ? 'loading' : ''}`}
            disabled={saving}
          >
            {saving ? 'Saving...' : 'Save Configuration'}
          </button>
        </form>

        <div className="mt-5 p-4 rounded-xl bg-warning-soft border border-warning-20">
          <h5 style={{ fontSize: '0.9rem', fontWeight: 600 }} className="mb-2 text-warning">
            ⚠️ How to get your API Key
          </h5>
          <ol className="small m-0 pl-3 opacity-90">
            <li className="mb-1">Open your messaging app (Telegram, WhatsApp, or Signal).</li>
            <li className="mb-1">Send <strong>/start</strong> to <strong>@CallMeBot_txebot</strong> (Telegram) or follow the instructions on the CallMeBot website.</li>
            <li className="mb-1">You will receive your API Key via the bot.</li>
            <li>Paste it above and click Save!</li>
          </ol>
        </div>
      </div>
    </div>
  );
}

export default function CallMeBot() {
  const location = useLocation();
  const currentTab = location.pathname.split('/').pop() || 'callmebot';

  return (
    <div className="animate-fade-in">
      <header className="page-header mb-4">
        <div className="d-flex align-center gap-3">
          <Link to="/dashboard/integration" className="btn btn-icon glass-card p-2" style={{ textDecoration: 'none' }}>
            ←
          </Link>
          <div className="d-flex align-baseline gap-2">
            <h1 className="m-0" style={{ fontSize: '1.8rem', fontWeight: 700 }}>CallMeBot</h1>
            <span className="text-muted opacity-50" style={{ fontSize: '1rem' }}>Integration</span>
          </div>
        </div>
      </header>

      <div className="page-body">
        <div className="row">
          <div className="col-lg-3 mb-4">
             <div className="list-group list-group-transparent mb-0 glass-card p-2">
                <Link 
                  to="/dashboard/integration/communication/callmebot" 
                  className={`list-group-item list-group-item-action rounded border-0 ${currentTab === 'callmebot' ? 'active bg-primary text-white' : 'text-muted'}`}
                  style={{ padding: '12px 16px' }}
                >
                  <span className="icon mr-3" style={{ marginRight: '10px' }}>🤖</span>
                  Setup
                </Link>
                <a 
                  href="https://gladysassistant.com/docs/integrations/callmebot" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="list-group-item list-group-item-action rounded mt-1 text-muted border-0"
                  style={{ padding: '12px 16px' }}
                >
                  <span className="icon mr-3" style={{ opacity: 0.7, marginRight: '10px' }}>📖</span>
                  Documentation
                </a>
             </div>
          </div>
          
          <div className="col-lg-9">
            <Routes>
              <Route path="/" element={<CallMeBotSetup />} />
            </Routes>
          </div>
        </div>
      </div>
    </div>
  );
}
