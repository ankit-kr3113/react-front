import React, { useState, useEffect, useContext, useCallback, useRef } from 'react';
import dayjs from 'dayjs';
import { AppContext } from '../../../context/AppContext.jsx';

const WEBSOCKET_MESSAGE_TYPES = {
  MQTT: {
    DEBUG_NEW_MQTT_MESSAGE: 'mqtt.debug-new-mqtt-message'
  }
};

export default function MqttDebug() {
  const { state } = useContext(AppContext);
  const [messages, setMessages] = useState([]);
  const [debugModeActivated, setDebugModeActivated] = useState(false);
  const timeoutRef = useRef(null);

  const setDebugMode = useCallback(async () => {
    try {
      await state.httpClient.post('/api/v1/service/mqtt/debug_mode', {
        debug_mode: true
      });
      setDebugModeActivated(true);
      
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      timeoutRef.current = setTimeout(() => {
        setDebugModeActivated(false);
      }, 120 * 1000);
    } catch (e) {
      console.error(e);
    }
  }, [state.httpClient]);

  const displayNewMqttMessage = useCallback((payload) => {
    const now = dayjs().format('HH:mm:ss');
    const message = { ...payload, date: now, id: Date.now() + Math.random() };
    setMessages(prev => [message, ...prev].slice(0, 50));
  }, []);

  useEffect(() => {
    setDebugMode();
    const dispatcher = state.session?.dispatcher;
    if (dispatcher) {
      dispatcher.addListener(WEBSOCKET_MESSAGE_TYPES.MQTT.DEBUG_NEW_MQTT_MESSAGE, displayNewMqttMessage);
    }
    
    return () => {
      if (dispatcher) {
        dispatcher.removeListener(WEBSOCKET_MESSAGE_TYPES.MQTT.DEBUG_NEW_MQTT_MESSAGE, displayNewMqttMessage);
      }
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, [setDebugMode, displayNewMqttMessage, state.session]);

  return (
    <div className="animate-fade-in mt-2">
      <div className="card glass-card">
        <div className="card-header p-4 d-flex justify-between align-center">
          <h3 className="card-title m-0">MQTT Debug</h3>
          <button className="btn btn-sm btn-outline-white-20 d-flex align-center gap-2" onClick={setDebugMode}>
            <span>Refresh Debug Mode</span> 🔄
          </button>
        </div>
        <div className="card-body p-4">
          {debugModeActivated && (
            <div className="alert alert-success bg-glass-success border-0 mb-4 animate-pulse">
              <strong>Debug mode activated!</strong> You will see all incoming MQTT traffic below for 2 minutes.
            </div>
          )}
          <p className="text-muted small">
            This tool allows you to see all messages arriving on your MQTT broker in real-time. 
            Useful for identifying topics and debugging device payloads.
          </p>
        </div>
        
        <div className="table-responsive" style={{ maxHeight: '600px', overflowY: 'auto' }}>
          <table className="table table-hover table-outline table-vcenter card-table m-0">
            <thead className="sticky-top bg-dark" style={{ zIndex: 1, backgroundColor: 'rgba(0,0,0,0.8)' }}>
              <tr>
                <th className="p-3 bg-transparent">Date</th>
                <th className="p-3 bg-transparent">Topic</th>
                <th className="p-3 bg-transparent">Message</th>
              </tr>
            </thead>
            <tbody>
              {messages.map(message => (
                <tr key={message.id} className="animate-slide-in">
                  <td className="p-3 small text-muted font-monospace" style={{ width: '100px' }}>{message.date}</td>
                  <td className="p-3 small font-weight-bold" style={{ width: '250px', wordBreak: 'break-all' }}>{message.topic}</td>
                  <td className="p-3">
                    <pre className="m-0 p-2 rounded bg-black-20 text-info small" style={{ whiteSpace: 'pre-wrap', border: '1px solid rgba(255,255,255,0.05)' }}>
                      {message.message}
                    </pre>
                  </td>
                </tr>
              ))}
              {messages.length === 0 && (
                <tr>
                  <td colSpan="3" className="text-center py-5 opacity-50">
                    {debugModeActivated ? (
                      <div>
                        <div className="spinner-border spinner-border-sm mr-2" role="status"></div>
                        Waiting for MQTT messages...
                      </div>
                    ) : (
                      "Activate debug mode to see messages."
                    )}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
