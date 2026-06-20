export const environment = {
  production: true,
  apiUrl: '/api/v1',
  wsUrl: 'wss://smart-energy.example.com',
  defaultLanguage: 'fr',
  supportedLanguages: ['fr', 'en'],
  tokenRefreshInterval: 4 * 60 * 1000, // 4 minutes
  authConfig: {
    tokenKey: 'access_token',
    refreshTokenKey: 'refresh_token',
    userKey: 'current_user'
  },
  monitoring: {
    enableLogging: false,
    logLevel: 'error'
  }
};
