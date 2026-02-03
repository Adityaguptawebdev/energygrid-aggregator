import { CONFIG } from './config.js';
import { generateSignature, getCurrentTimestamp } from './signature.js';
import { RateLimiter } from './rateLimiter.js';

export class ApiClient {
  constructor() {
    this.rateLimiter = new RateLimiter();
  }

  async queryDevices(snList) {
    await this.rateLimiter.waitForNextRequest();

    const timestamp = getCurrentTimestamp();
    const signature = generateSignature(CONFIG.ENDPOINT, timestamp);

    const url = `${CONFIG.BASE_URL}${CONFIG.ENDPOINT}`;
    const headers = {
      'Content-Type': 'application/json',
      'signature': signature,
      'timestamp': timestamp,
    };
    const body = JSON.stringify({ sn_list: snList });

    let retries = 0;
    while (retries <= CONFIG.MAX_RETRIES) {
      try {
        const response = await fetch(url, {
          method: 'POST',
          headers,
          body,
        });

        if (response.status === 429) {
          console.log(`Rate limit hit for batch ${snList[0]} to ${snList[snList.length - 1]}. Retrying...`);
          retries++;
          await new Promise(resolve => setTimeout(resolve, CONFIG.RETRY_DELAY_MS));
          continue;
        }

        if (!response.ok) {
          throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }

        const data = await response.json();
        return data.data;
      } catch (error) {
        console.error(`Error querying batch ${snList[0]} to ${snList[snList.length - 1]}: ${error.message}`);
        retries++;
        if (retries > CONFIG.MAX_RETRIES) {
          throw error;
        }
        await new Promise(resolve => setTimeout(resolve, CONFIG.RETRY_DELAY_MS));
      }
    }
  }
}
