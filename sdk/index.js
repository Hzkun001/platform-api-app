/**
 * Official Node.js Client SDK for Platform API Gateway
 */
class ApiGatewayClient {
  /**
   * @param {string} apiKey - Your API Key (e.g. 'apigw_live_xxxxxxxx')
   * @param {Object} [options]
   * @param {string} [options.baseUrl='http://localhost:3000/api/v1'] - Base Gateway URL
   * @param {number} [options.timeout=10000] - Request timeout in ms
   */
  constructor(apiKey, options = {}) {
    if (!apiKey) {
      throw new Error('API Key is required to initialize ApiGatewayClient');
    }

    this.apiKey = apiKey;
    this.baseUrl = (options.baseUrl || 'http://localhost:3000/api/v1').replace(/\/$/, '');
    this.timeout = options.timeout || 10000;

    // Initialize Service namespaces
    this.weather = {
      getForecast: (params) => this.request('GET', '/weather/forecast', params),
      getProvinces: () => this.request('GET', '/weather/provinces'),
    };

    this.earthquake = {
      getLatest: () => this.request('GET', '/earthquake/latest'),
      getFelt: () => this.request('GET', '/earthquake/felt'),
    };

    this.prayer = {
      getTimes: (params) => this.request('GET', '/prayer/times', params),
      getQibla: (params) => this.request('GET', '/prayer/qibla', params),
    };

    this.anime = {
      search: (params) => this.request('GET', '/anime/search', params),
      getTop: (params) => this.request('GET', '/anime/top', params),
      getDetail: (id) => this.request('GET', `/anime/${id}`),
    };

    this.movies = {
      search: (params) => this.request('GET', '/movies/search', params),
      getPopular: () => this.request('GET', '/movies/popular'),
    };

    this.currency = {
      getRates: (params) => this.request('GET', '/currency/rates', params),
      convert: (params) => this.request('GET', '/currency/convert', params),
    };
  }

  /**
   * Internal HTTP Request Handler
   */
  async request(method, path, queryParams = {}) {
    const url = new URL(`${this.baseUrl}${path}`);
    if (queryParams && Object.keys(queryParams).length > 0) {
      Object.keys(queryParams).forEach((key) => {
        if (queryParams[key] !== undefined && queryParams[key] !== null) {
          url.searchParams.append(key, queryParams[key]);
        }
      });
    }

    const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timeoutId = controller ? setTimeout(() => controller.abort(), this.timeout) : null;

    try {
      const response = await fetch(url.toString(), {
        method,
        headers: {
          'X-API-Key': this.apiKey,
          Accept: 'application/json',
          'User-Agent': 'ApiGatewaySDK/1.0.0 (Node.js)',
        },
        signal: controller ? controller.signal : undefined,
      });

      const body = await response.json();

      if (!response.ok || !body.success) {
        const error = new Error(body.message || `API Request failed with status ${response.status}`);
        error.statusCode = response.status;
        error.type = body.error?.type || 'API_ERROR';
        throw error;
      }

      return body;
    } finally {
      if (timeoutId) clearTimeout(timeoutId);
    }
  }
}

module.exports = ApiGatewayClient;
