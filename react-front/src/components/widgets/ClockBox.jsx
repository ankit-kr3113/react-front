import React, { useState, useEffect } from 'react';

export default function ClockBox({ box }) {
  const [time, setTime] = useState(new Date());
  const clockType = box?.config?.clock_type || 'digital';
  const showDate = box?.config?.showDate !== false;

  useEffect(() => {
    const timer = setInterval(() => {
      setTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const timeStr = time.toLocaleTimeString([], { 
    hour: '2-digit', 
    minute: '2-digit',
    second: box?.config?.clock_display_second ? '2-digit' : undefined
  });

  const dateStr = time.toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric'
  });

  if (clockType === 'analog') {
    // Basic analog representation using CSS
    const seconds = time.getSeconds();
    const minutes = time.getMinutes();
    const hours = time.getHours();

    return (
      <div className="clock-box analog d-flex flex-column align-center justify-center p-4">
        <div className="analog-clock-face" style={{ 
          width: '150px', 
          height: '150px', 
          borderRadius: '50%', 
          border: '2px solid var(--border-color)', 
          position: 'relative',
          background: 'rgba(255, 255, 255, 0.05)',
          backdropFilter: 'blur(5px)'
        }}>
          {/* Hour hand */}
          <div style={{
            position: 'absolute',
            bottom: '50%',
            left: '50%',
            width: '4px',
            height: '40px',
            background: 'var(--primary-color)',
            borderRadius: '4px',
            transformOrigin: 'bottom',
            transform: `translateX(-50%) rotate(${(hours % 12) * 30 + minutes * 0.5}deg)`,
            zIndex: 2
          }} />
          {/* Minute hand */}
          <div style={{
            position: 'absolute',
            bottom: '50%',
            left: '50%',
            width: '2px',
            height: '60px',
            background: 'white',
            borderRadius: '2px',
            transformOrigin: 'bottom',
            transform: `translateX(-50%) rotate(${minutes * 6}deg)`,
            zIndex: 1
          }} />
          {/* Center dot */}
          <div style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            width: '8px',
            height: '8px',
            background: 'var(--primary-color)',
            borderRadius: '50%',
            transform: 'translate(-50%, -50%)',
            zIndex: 3
          }} />
        </div>
        {showDate && <div className="mt-3 text-muted" style={{ fontSize: '0.9rem' }}>{dateStr}</div>}
      </div>
    );
  }

  return (
    <div className="clock-box digital d-flex flex-column align-center justify-center p-4">
      <div className="time-display" style={{ 
        fontSize: '3.5rem', 
        fontWeight: '700', 
        fontFamily: 'monospace',
        letterSpacing: '-2px',
        background: 'linear-gradient(135deg, #fff 0%, #aaa 100%)',
        WebkitBackgroundClip: 'text',
        WebkitTextFillColor: 'transparent'
      }}>
        {timeStr}
      </div>
      {showDate && (
        <div className="date-display text-muted mt-1" style={{ fontSize: '1.1rem' }}>
          {dateStr}
        </div>
      )}
    </div>
  );
}
