import devices from './integrations/devices.json';
import communications from './integrations/communications.json';
import weathers from './integrations/weathers.json';

const integrationsByType = {
  device: devices.map(i => ({ ...i, type: 'device', icon: '🔌' })),
  communication: communications.map(i => ({ ...i, type: 'communication', icon: '📞' })),
  weather: weathers.map(i => ({ ...i, type: 'weather', icon: '☁️' }))
};

const integrations = [
  ...integrationsByType.device,
  ...integrationsByType.communication,
  ...integrationsByType.weather
];

const categories = [
  { type: 'all', label: 'All', icon: '🧩' },
  { type: 'device', label: 'Devices', icon: '🔌' },
  { type: 'weather', label: 'Weather', icon: '☁️' },
  { type: 'communication', label: 'Communication', icon: '📞' }
];

export { integrations, integrationsByType, categories };
