const { createProxyMiddleware } = require('http-proxy-middleware');
const backendURL = process.env.VITE_NEBRASKA_BACKEND_URL || 'http://localhost:8000';

module.exports = function (app) {
  app.use('/api', createProxyMiddleware({ target: backendURL, changeOrigin: true }));
  app.use('/config', createProxyMiddleware({ target: backendURL, changeOrigin: true }));
};
