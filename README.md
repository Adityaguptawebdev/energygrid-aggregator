# EnergyGrid Data Aggregator Client

A Node.js client application for querying device data from the EnergyGrid Data Aggregator API. This application generates 500 serial numbers, batches them into groups of 10, and queries the API at exactly 1 request per second while handling retries and security requirements.

## Features

- Generates 500 serial numbers (SN-000 to SN-499)
- Batches requests in groups of 10 serial numbers
- Implements exact 1 request per second rate limiting
- MD5 signature-based authentication
- Graceful retry logic for HTTP 429 and network errors
- Batch-by-batch progress logging
- Aggregates all device data into a single result array
- Clean, modular architecture using ES Modules

## Prerequisites

- Node.js (version 14 or higher)
- npm

## Installation

1. Clone or download the project files
2. Navigate to the project directory
3. Install dependencies (though none are required as only built-in libraries are used):

```bash
npm install
```

## Usage

### Start the Mock Server

The application requires a mock backend server running at `http://localhost:3000`. A simple mock server is provided:

```bash
node mockServer.js
```

This starts a basic HTTP server that responds to POST requests at `/device/real/query` with mock device data.

### Run the Client

In a separate terminal, run the client application:

```bash
npm start
```

Or directly:

```bash
node src/index.js
```

The application will:
1. Generate 500 serial numbers
2. Split them into 50 batches of 10
3. Query the API at 1 request per second
4. Log progress for each batch
5. Aggregate and display all device data

## Project Structure

```
energygrid-aggregator/
├── src/
│   ├── config.js          # Configuration constants
│   ├── signature.js       # MD5 signature generation
│   ├── rateLimiter.js     # Request rate limiting
│   ├── apiClient.js       # API client with retry logic
│   └── index.js           # Main application entry point
├── mockServer.js          # Simple mock backend server
├── package.json           # Project metadata and scripts
└── README.md              # This file
```

## API Details

### Endpoint
- **URL**: `http://localhost:3000/device/real/query`
- **Method**: POST
- **Content-Type**: application/json

### Request Headers
- `signature`: MD5 hash of `url_path + token + timestamp`
- `timestamp`: Current time in milliseconds as string

### Request Body
```json
{
  "sn_list": ["SN-000", "SN-001", ..., "SN-009"]
}
```

### Response
```json
{
  "data": [
    {
      "sn": "SN-000",
      "power": "3.21 kW",
      "status": "Online",
      "last_updated": "ISO_TIMESTAMP"
    }
  ]
}
```

## Security

Each request includes:
- **Timestamp**: Current Unix timestamp in milliseconds
- **Signature**: MD5 hash of `/device/real/query` + `interview_token_123` + timestamp

## Rate Limiting

- Exactly 1 request per second (1000ms intervals)
- No external rate-limiting libraries used
- Timer-based implementation ensures precise timing

## Error Handling

- Retries up to 3 times on:
  - HTTP 429 (Too Many Requests)
  - Network failures
- 2-second delay between retries
- Continues processing remaining batches on individual batch failures

## Dependencies

- **crypto**: For MD5 signature generation (built-in)
- **fetch**: For HTTP requests (built-in in Node.js 18+, polyfill may be needed for older versions)

## Output

The application logs:
- Batch processing progress
- Number of devices retrieved per batch
- Total aggregated data at completion

Example output:
```
Starting to query 50 batches of devices...
Processing batch 1/50: SN-000 to SN-009
Batch 1 completed. Retrieved 10 devices.
...
All batches processed. Total devices retrieved: 500
```

## Configuration

Modify `src/config.js` to change:
- API endpoint and token
- Batch size (max 10)
- Rate limit timing
- Retry attempts and delays

## License

ISC
