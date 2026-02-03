import { CONFIG } from './config.js';
import { ApiClient } from './apiClient.js';

// Generate 500 serial numbers from SN-000 to SN-499
function generateSerialNumbers() {
  const snList = [];
  for (let i = 0; i < 500; i++) {
    const sn = `SN-${i.toString().padStart(3, '0')}`;
    snList.push(sn);
  }
  return snList;
}

// Split into batches of 10
function createBatches(snList) {
  const batches = [];
  for (let i = 0; i < snList.length; i += CONFIG.BATCH_SIZE) {
    batches.push(snList.slice(i, i + CONFIG.BATCH_SIZE));
  }
  return batches;
}

async function main() {
  const snList = generateSerialNumbers();
  const batches = createBatches(snList);

  const apiClient = new ApiClient();
  const allData = [];

  console.log(`Starting to query ${batches.length} batches of devices...`);

  for (let i = 0; i < batches.length; i++) {
    const batch = batches[i];
    console.log(`Processing batch ${i + 1}/${batches.length}: ${batch[0]} to ${batch[batch.length - 1]}`);

    try {
      const data = await apiClient.queryDevices(batch);
      allData.push(...data);
      console.log(`Batch ${i + 1} completed. Retrieved ${data.length} devices.`);
    } catch (error) {
      console.error(`Failed to process batch ${i + 1}: ${error.message}`);
      // Continue with next batch or decide to stop
    }
  }

  console.log(`All batches processed. Total devices retrieved: ${allData.length}`);
  console.log('Aggregated data:', allData);
}

main().catch(console.error);
