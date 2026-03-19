import React from 'react';

const COLORS = [
  { value: '#3498db', label: 'Blue' },
  { value: '#e74c3c', label: 'Red' },
  { value: '#2ecc71', label: 'Green' },
  { value: '#2c3e50', label: 'Black' },
  { value: '#f1c40f', label: 'Yellow' },
  { value: '#8e44ad', label: 'Purple' }
];

export default function ColorPicker({ value, setColor }) {
  return (
    <div className="d-flex gap-2 flex-wrap">
      {COLORS.map(color => (
        <button
          key={color.value}
          type="button"
          onClick={() => setColor(color.value)}
          className={`btn p-0 rounded-circle d-flex align-center justify-center transition-all ${value === color.value ? 'ring-2 ring-white ring-offset-2 ring-offset-dark' : 'opacity-70 hover:opacity-100'}`}
          style={{ width: '32px', height: '32px', backgroundColor: color.value, border: 'none' }}
          title={color.label}
        >
          {value === color.value && (
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="20 6 9 17 4 12"></polyline>
            </svg>
          )}
        </button>
      ))}
    </div>
  );
}
