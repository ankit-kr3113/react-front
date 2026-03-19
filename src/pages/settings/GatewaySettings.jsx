import React, { useState, useEffect, useContext, useCallback } from 'react';
import { AppContext } from '../../context/AppContext.jsx';
import GatewayPricing from './gateway/GatewayPricing.jsx';
import GatewayLoginForm from './gateway/GatewayLoginForm.jsx';
import GatewayConfigured from './gateway/GatewayConfigured.jsx';

export default function GatewaySettings() {
  const { state } = useContext(AppContext);
  const [gatewayStatus, setGatewayStatus] = useState(null);
  const [instanceKeys, setInstanceKeys] = useState(null);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState('PRICING'); // PRICING, LOGIN, SUCCESS, CONFIGURED
  const [loginStatus, setLoginStatus] = useState(null); // loading, error, null
  const [loginStep2, setLoginStep2] = useState(false);
  const [loginResults, setLoginResults] = useState(null);

  const fetchStatus = useCallback(async () => {
    try {
      setLoading(true);
      const status = await state.httpClient.get('/api/v1/gateway/status');
      setGatewayStatus(status);
      
      if (status.configured) {
        setView('CONFIGURED');
        const keys = await state.httpClient.get('/api/v1/gateway/instance/key');
        setInstanceKeys(keys);
      } else {
        setView('PRICING');
      }
    } catch (e) {
      console.error('Failed to fetch gateway status', e);
    } finally {
      setLoading(false);
    }
  }, [state.httpClient]);

  useEffect(() => {
    fetchStatus();
  }, [fetchStatus]);

  const handleLogin = async (email, password) => {
    setLoginStatus('loading');
    try {
      const res = await state.httpClient.post('/api/v1/gateway/login', { email, password });
      setLoginResults(res);
      setLoginStep2(true);
      setLoginStatus(null);
    } catch (e) {
        setLoginStatus('error');
    }
  };

  const handleLogin2FA = async (code) => {
    setLoginStatus('loading');
    try {
      await state.httpClient.post('/api/v1/gateway/login-two-factor', {
        two_factor_token: loginResults.two_factor_token,
        two_factor_code: code
      });
      // After success, refresh status
      await fetchStatus();
    } catch (e) {
      setLoginStatus('error');
    }
  };

  const handleDisconnect = async () => {
    if (!window.confirm('Are you sure you want to disconnect from Gladys Plus?')) return;
    try {
      await state.httpClient.post('/api/v1/gateway/logout');
      fetchStatus();
    } catch (e) {
      console.error('Failed to logout', e);
    }
  };

  if (loading) return <div className="spinner-wrapper"><div className="spinner"></div></div>;

  return (
    <div className="animate-fade-in">
      {view === 'PRICING' && (
        <GatewayPricing 
          onShowLogin={() => setView('LOGIN')} 
          userLanguage={state.user.language} 
        />
      )}
      
      {view === 'LOGIN' && (
        <GatewayLoginForm 
          status={loginStatus}
          step2={loginStep2}
          onLogin={handleLogin}
          onLogin2FA={handleLogin2FA}
          onCancel={() => {
            setView('PRICING');
            setLoginStep2(false);
            setLoginStatus(null);
          }}
        />
      )}

      {view === 'CONFIGURED' && (
        <GatewayConfigured 
          gatewayStatus={gatewayStatus}
          instanceKeys={instanceKeys}
          onDisconnect={handleDisconnect}
        />
      )}
    </div>
  );
}
