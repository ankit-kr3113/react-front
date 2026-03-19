import React, { useState, useEffect, useContext } from 'react';
import { AppContext } from '../../context/AppContext.jsx';

export default function CameraBox({ box }) {
  const { state } = useContext(AppContext);
  const [camera, setCamera] = useState(null);
  const [image, setImage] = useState(null);

  useEffect(() => {
    if (!box || !box.camera) return;
    // Fetch camera image from same endpoint Preact used
    state.httpClient.get(`/api/v1/camera/${box.camera}/image`)
      .then(res => {
        setCamera({ name: box.name || 'Camera' });
        setImage(res ? `data:${res}` : null);
      })
      .catch((e) => {
        console.error(e);
        setImage(null);
      });
  }, [box.camera, state.httpClient]);

  return (
    <div className="dashboard-box glass-card" style={{ padding: 0, overflow: 'hidden' }}>
      <div className="box-title" style={{ padding: '12px 16px', marginBottom: 0 }}>
        {camera?.name || 'Camera'}
      </div>
      <div style={{ aspectRatio: '16/9', background: '#000', position: 'relative' }}>
        {image ? (
          <img src={image} alt="Camera feed" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        ) : (
          <div className="spinner-wrapper"><div className="spinner"></div></div>
        )}
        <div style={{ position: 'absolute', bottom: '8px', right: '8px' }}>
          <span className="badge badge-danger">LIVE</span>
        </div>
      </div>
    </div>
  );
}
