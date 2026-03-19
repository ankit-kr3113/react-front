import React from 'react';
import DeviceFeature from './DeviceFeature';

const DeviceFeatures = ({ features = [] }) => {
  if (features.length > 0) {
    return (
      <div className="device-features d-flex flex-wrap">
        {features.map((feature, index) => (
          <DeviceFeature key={index} feature={feature} />
        ))}
      </div>
    );
  }

  return (
    <div className="font-italic text-muted">
      No features found for this device.
    </div>
  );
};

export default DeviceFeatures;
