export const environment = {
  production: false,
  apiUrl: 'http://localhost:8080/api/v1',
  wsUrl: 'ws://localhost:8080',
  defaultLanguage: 'fr',
  supportedLanguages: ['fr', 'en'],
  tokenRefreshInterval: 4 * 60 * 1000, // 4 minutes
  authConfig: {
    tokenKey: 'access_token',
    refreshTokenKey: 'refresh_token',
    userKey: 'current_user'
  },
  monitoring: {
    enableLogging: true,
    logLevel: 'debug'
  }
};
