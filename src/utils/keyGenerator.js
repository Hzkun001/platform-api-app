const crypto = require('crypto');

/**
 * Generate a new secure API Key
 * Format: apigw_live_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
 */
function generateApiKey() {
  const bytes = crypto.randomBytes(24).toString('hex');
  const rawKey = `apigw_live_${bytes}`;
  const keyPrefix = rawKey.substring(0, 16); // 'apigw_live_xxxx'
  const keyHash = hashApiKey(rawKey);

  return {
    rawKey,
    keyPrefix,
    keyHash,
  };
}

/**
 * Hash API Key with SHA-256 for secure DB storage
 */
function hashApiKey(key) {
  return crypto.createHash('sha256').update(key).digest('hex');
}

module.exports = {
  generateApiKey,
  hashApiKey,
};
