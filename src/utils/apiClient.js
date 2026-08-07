const { UpstreamError } = require('./errors');
const logger = require('./logger');

function createApiClient(baseURL, options = {}) {
  const provider = options.providerName || baseURL;
  
  return {
    async get(path, config = {}) {
      const url = `${baseURL}${path}`;
      const timeout = config.timeout || options.timeout || 8000;
      
      try {
        const controller = new AbortController();
        const id = setTimeout(() => controller.abort(), timeout);
        
        const res = await fetch(url, {
          headers: {
            'User-Agent': 'Platform-API-Gateway/1.0',
            Accept: 'application/json',
            ...options.headers,
            ...config.headers
          },
          signal: controller.signal
        });
        clearTimeout(id);

        if (!res.ok) throw new UpstreamError(`Upstream API returned status ${res.status}`, provider);
        return { data: await res.json(), status: res.status };
      } catch (err) {
        logger.error(`[Upstream Call Failed] ${provider}: ${err.message}`);
        if (err.name === 'AbortError') throw new UpstreamError(`Upstream API unreachable/timeout`, provider);
        throw err instanceof UpstreamError ? err : new UpstreamError(err.message, provider);
      }
    }
  };
}

module.exports = { createApiClient };
