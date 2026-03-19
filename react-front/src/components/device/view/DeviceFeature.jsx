import React from 'react';
import { DeviceFeatureCategoriesIcon } from '../../../utils/consts';

const DeviceFeature = ({ feature }) => {
  const categoryIcon = DeviceFeatureCategoriesIcon[feature.category];
  const icon = categoryIcon ? categoryIcon[feature.type] || 'help-circle' : 'help-circle';
  
  return (
    <span className="badge badge-outline mr-1 mb-1 d-inline-flex align-center gap-1">
      {/* For now we just use the feature category/type as text, ideally we'd have a translation system like i18n */}
      {feature.category}: {feature.type}
      <i className={`fe fe-${icon}`} />
    </span>
  );
};

export default DeviceFeature;
