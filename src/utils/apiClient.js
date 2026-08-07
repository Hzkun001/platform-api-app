const axios = require('axios');
const { UpstreamError } = require('./errors');
const logger = require('./logger');

/**
 * Creates a configured Axios client instance for external upstream APIs
 */
function createApiClient(baseURL, options = {}) {
  const client = axios.create({
    baseURL,
    timeout: options.timeout || 8000,
    headers: {
      'User-Agent': 'Platform-API-Gateway/1.0',
      Accept: 'application/json',
      ...options.headers,
    },
  });

  client.interceptors.response.use(
    (response) => response,
    (error) => {
      const provider = options.providerName || baseURL;
      logger.error(`[Upstream Call Failed] ${provider}: ${error.message}`);

      if (error.response) {
        throw new UpstreamError(
          `Upstream API returned status ${error.response.status}`,
          provider
        );
      } else if (error.request) {
        throw new UpstreamError(`Upstream API unreachable/timeout`, provider);
      }
      throw new UpstreamError(error.message, provider);
    }
  );

  return client;
}

module.exports = { createApiClient };
