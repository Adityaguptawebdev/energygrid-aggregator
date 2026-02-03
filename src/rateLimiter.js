import { CONFIG } from './config.js';

export class RateLimiter {
  constructor() {
    this.lastRequestTime = 0;
  }

  async waitForNextRequest() {
    const now = Date.now();
    const timeSinceLastRequest = now - this.lastRequestTime;
    const waitTime = Math.max(0, CONFIG.RATE_LIMIT_MS - timeSinceLastRequest);

    if (waitTime > 0) {
      await new Promise(resolve => setTimeout(resolve, waitTime));
    }

    this.lastRequestTime = Date.now();
  }
}
