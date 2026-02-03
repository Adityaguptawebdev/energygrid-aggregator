import crypto from 'crypto';
import { CONFIG } from './config.js';

export function generateSignature(urlPath, timestamp) {
  const data = urlPath + CONFIG.TOKEN + timestamp;
  return crypto.createHash('md5').update(data).digest('hex');
}

export function getCurrentTimestamp() {
  return Date.now().toString();
}
