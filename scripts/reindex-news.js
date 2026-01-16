#!/usr/bin/env node

/**
 * Script to reindex News entities in the search index
 * This is needed when news items are created but don't appear in the mobile app
 * 
 * Usage:
 *   node scripts/reindex-news.js [--token YOUR_TOKEN] [--api-url http://localhost:8080]
 */

const https = require('https');
const http = require('http');

const args = process.argv.slice(2);
let token = null;
let apiBaseUrl = 'http://localhost:8080';

// Parse command line arguments
for (let i = 0; i < args.length; i++) {
  if (args[i] === '--token' && args[i + 1]) {
    token = args[i + 1];
    i++;
  } else if (args[i] === '--api-url' && args[i + 1]) {
    apiBaseUrl = args[i + 1];
    i++;
  } else if (args[i] === '--help' || args[i] === '-h') {
    console.log(`
Usage: node scripts/reindex-news.js [options]

Options:
  --token TOKEN      Authentication token (required if not using Keycloak)
  --api-url URL     API base URL (default: http://localhost:8080)
  --help, -h        Show this help message

Example:
  node scripts/reindex-news.js --token "your-token-here"
    `);
    process.exit(0);
  }
}

const endpoint = `${apiBaseUrl}/v1/search-index`;
const url = new URL(endpoint);

const options = {
  hostname: url.hostname,
  port: url.port || (url.protocol === 'https:' ? 443 : 80),
  path: url.pathname,
  method: 'PUT',
  headers: {
    'Content-Type': 'application/json',
  }
};

if (token) {
  options.headers['Authorization'] = `Bearer ${token}`;
}

const requestBody = JSON.stringify({
  entityNames: ['News']
});

console.log('Reindexing News entities...');
console.log(`API Endpoint: ${endpoint}`);

const client = url.protocol === 'https:' ? https : http;

const req = client.request(options, (res) => {
  let data = '';

  res.on('data', (chunk) => {
    data += chunk;
  });

  res.on('end', () => {
    if (res.statusCode === 202) {
      console.log('✓ Success! News reindexing has been triggered.');
      console.log('Note: Reindexing happens asynchronously. Wait a few seconds and refresh your mobile app.');
    } else if (res.statusCode === 401 || res.statusCode === 403) {
      console.error('✗ Error: Authentication failed.');
      console.error('You need to provide a valid authentication token.');
      console.error('\nTo get a token from Keycloak:');
      console.error(`  curl -X POST 'http://localhost:8090/realms/swcode/protocol/openid-connect/token' \\`);
      console.error(`    -d 'client_id=urbo-api' \\`);
      console.error(`    -d 'username=YOUR_USERNAME' \\`);
      console.error(`    -d 'password=YOUR_PASSWORD' \\`);
      console.error(`    -d 'grant_type=password'`);
      console.error('\nThen run:');
      console.error(`  node scripts/reindex-news.js --token "YOUR_TOKEN"`);
      process.exit(1);
    } else {
      console.error(`✗ Error: HTTP ${res.statusCode}`);
      if (data) {
        console.error(`Response: ${data}`);
      }
      process.exit(1);
    }
  });
});

req.on('error', (error) => {
  console.error(`✗ Request failed: ${error.message}`);
  process.exit(1);
});

req.write(requestBody);
req.end();
