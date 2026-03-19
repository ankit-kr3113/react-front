import React from 'react';

const ACTIONS = [
  { type: 'device.set-value', label: 'Control Device', icon: '💡' },
  { type: 'message.send', label: 'Send Message', icon: '💬' },
  { type: 'scene.start', label: 'Start Scene', icon: '🎬' },
  { type: 'delay', label: 'Wait', icon: '⏳' },
  { type: 'http.request', label: 'HTTP Request', icon: '🌐' },
  { type: 'music.play-notification', label: 'Play Sound', icon: '🔔' },
  { type: 'house.is-empty', label: 'Check House Empty', icon: '🏠' },
  { type: 'condition.only-continue-if', label: 'Condition', icon: '❓' }
];

export default function ActionSelector({ onSelect }) {
  return (
    <div className="action-selector grid-3 gap-2">
      {ACTIONS.map(a => (
        <button 
          key={a.type} 
          className="card glass-card p-3 d-flex flex-column align-center gap-2 btn-ghost"
          onClick={() => onSelect(a.type)}
        >
          <div style={{ fontSize: '1.5rem' }}>{a.icon}</div>
          <div style={{ fontSize: '0.8rem', fontWeight: '500' }}>{a.label}</div>
        </button>
      ))}
    </div>
  );
}
