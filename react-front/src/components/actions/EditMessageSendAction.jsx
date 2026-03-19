import React from 'react';

export default function EditMessageSendAction({ action, onUpdate }) {
  return (
    <div className="action-config mt-3">
      <div className="form-group mb-3">
        <label className="form-label">Message Content</label>
        <textarea 
          className="form-control"
          rows="3"
          value={action.text || ''}
          onChange={e => onUpdate({ text: e.target.value })}
          placeholder="What should the message say?"
        ></textarea>
        <small className="text-muted">You can use {"{{vars}}"} for dynamic content.</small>
      </div>
    </div>
  );
}
