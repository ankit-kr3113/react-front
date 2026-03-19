import React from 'react';

export default function EditTimeScheduledTrigger({ trigger, onUpdate }) {
  const days = [
    { value: 'monday', label: 'Mon' },
    { value: 'tuesday', label: 'Tue' },
    { value: 'wednesday', label: 'Wed' },
    { value: 'thursday', label: 'Thu' },
    { value: 'friday', label: 'Fri' },
    { value: 'saturday', label: 'Sat' },
    { value: 'sunday', label: 'Sun' }
  ];

  const toggleDay = (day) => {
    const currentDays = trigger.days || [];
    const newDays = currentDays.includes(day)
      ? currentDays.filter(d => d !== day)
      : [...currentDays, day];
    onUpdate({ days: newDays });
  };

  return (
    <div className="trigger-config mt-3">
      <div className="form-group mb-3">
        <label className="form-label">Time</label>
        <input 
          type="time" 
          className="form-control"
          value={trigger.time || '12:00'}
          onChange={e => onUpdate({ time: e.target.value })}
        />
      </div>
      <div className="form-group">
        <label className="form-label">Days</label>
        <div className="d-flex flex-wrap gap-2">
          {days.map(d => (
            <button
              key={d.value}
              className={`btn btn-xs ${trigger.days?.includes(d.value) ? 'btn-primary' : 'btn-outline'}`}
              onClick={() => toggleDay(d.value)}
            >
              {d.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
