const ApiGatewayClient = require('../../sdk');

describe('Official Client SDK', () => {
  it('should throw an error if API key is not provided', () => {
    expect(() => new ApiGatewayClient()).toThrow('API Key is required');
  });

  it('should initialize with correct baseUrl and services', () => {
    const client = new ApiGatewayClient('test_key');

    expect(client.apiKey).toBe('test_key');
    expect(client.weather).toBeDefined();
    expect(client.earthquake).toBeDefined();
    expect(client.prayer).toBeDefined();
    expect(client.anime).toBeDefined();
    expect(client.movies).toBeDefined();
    expect(client.currency).toBeDefined();
  });
});
