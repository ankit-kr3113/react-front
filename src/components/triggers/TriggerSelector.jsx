import React from 'react';

const TRIGGERS = [
  { type: 'mqtt.incoming-message', label: 'MQTT Message', icon: '📡' },
  { type: 'device.state-changed', label: 'Device State', icon: '💡' },
  { type: 'time.scheduled', label: 'Scheduled Time', icon: '⏰' },
  { type: 'calendar.event-is-starting', label: 'Calendar Event', icon: '📅' },
  { type: 'house.empty', label: 'House Empty', icon: '🏠' },
  { type: 'house.no-longer-empty', label: 'House No Longer Empty', icon: '👨‍👩‍👧‍👦' },
  { type: 'user.back-home', label: 'User Back Home', icon: '🚶' },
  { type: 'user.left-home', label: 'User Left Home', icon: '🏃' }
];

export default function TriggerSelector({ onSelect }) {
  return (
    <div className="trigger-selector grid-3 gap-2">
      {TRIGGERS.map(t => (
        <button 
          key={t.type} 
          className="card glass-card p-3 d-flex flex-column align-center gap-2 btn-ghost"
          onClick={() => onSelect(t.type)}
        >
          <div style={{ fontSize: '1.5rem' }}>{t.icon}</div>
          <div style={{ fontSize: '0.8rem', fontWeight: '500' }}>{t.label}</div>
        </button>
      ))}
    </div>
  );
}
