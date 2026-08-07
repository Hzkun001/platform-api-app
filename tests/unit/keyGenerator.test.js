const { generateApiKey, hashApiKey } = require('../../src/utils/keyGenerator');

describe('API Key Generator Utility', () => {
  it('should generate an API key with correct format and prefix', () => {
    const { rawKey, keyPrefix, keyHash } = generateApiKey();

    expect(rawKey).toBeDefined();
    expect(rawKey.startsWith('apigw_live_')).toBe(true);
    expect(keyPrefix).toBe(rawKey.substring(0, 16));
    expect(keyHash).toHaveLength(64); // SHA-256 hex length
  });

  it('should generate unique keys each time', () => {
    const key1 = generateApiKey();
    const key2 = generateApiKey();

    expect(key1.rawKey).not.toEqual(key2.rawKey);
    expect(key1.keyHash).not.toEqual(key2.keyHash);
  });

  it('should deterministically hash the same raw key', () => {
    const raw = 'apigw_live_test123';
    const hash1 = hashApiKey(raw);
    const hash2 = hashApiKey(raw);

    expect(hash1).toEqual(hash2);
  });
});
