const config = {
  gladysGatewayApiUrl: import.meta.env.VITE_GLADYS_GATEWAY_API_URL || 'https://api.gladysgateway.com',
  localApiUrl: import.meta.env.VITE_LOCAL_API_URL || 'http://localhost:1443',
  webSocketUrl: import.meta.env.VITE_WEBSOCKET_URL || 'ws://localhost:1443',
  gatewayMode: import.meta.env.VITE_GATEWAY_MODE === 'true',
  demoMode: import.meta.env.VITE_DEMO_MODE === 'true',
};

export default config;
