import React from 'react';
import { Link } from 'react-router-dom';

const EmptyState = ({ matterEnabled }) => {
  return (
    <div className="col-12 py-5 text-center bg-white-5 rounded glass-card">
      <div style={{ fontSize: '4rem', marginBottom: '1.5rem', opacity: 0.5 }}>♾️</div>
      <h3 style={{ fontWeight: 500 }}>No Matter devices found</h3>
      {!matterEnabled && (
        <div className="alert alert-warning d-inline-block mt-3">
          Matter service is currently disabled. Please enable it in the <Link to="/dashboard/integration/device/matter/settings">Settings</Link> tab.
        </div>
      )}
      {matterEnabled && (
        <div className="mt-3">
          <p className="text-muted">You haven't paired any Matter devices yet.</p>
          <Link to="/dashboard/integration/device/matter/discover" className="btn btn-primary mt-2">
            Pair a Device
          </Link>
        </div>
      )}
    </div>
  );
};

export default EmptyState;
