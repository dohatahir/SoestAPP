#!/usr/bin/env node

/**
 * Script to check if all backend dependencies are ready
 * This helps diagnose why the backend might not be fully starting
 */

const http = require('http');

const services = [
  { name: 'PostgreSQL', port: 5432, type: 'tcp' },
  { name: 'Keycloak', port: 8090, type: 'http', path: '/realms/swcode' },
  { name: 'Meilisearch', port: 7700, type: 'http', path: '/health' },
  { name: 'LocalStack (S3)', port: 4566, type: 'http', path: '/_localstack/health' },
  { name: 'MongoDB', port: 27017, type: 'tcp' },
  { name: 'Orion', port: 1026, type: 'http', path: '/version' },
  { name: 'Kong', port: 8000, type: 'http', path: '/' },
  { name: 'Imgproxy', port: 8082, type: 'http', path: '/health' },
  { name: 'Backend API', port: 8080, type: 'http', path: '/actuator/health' },
];

function checkTcpPort(host, port) {
  return new Promise((resolve) => {
    const net = require('net');
    const socket = new net.Socket();
    const timeout = 2000;

    socket.setTimeout(timeout);
    socket.once('connect', () => {
      socket.destroy();
      resolve({ available: true });
    });
    socket.once('timeout', () => {
      socket.destroy();
      resolve({ available: false, error: 'Connection timeout' });
    });
    socket.once('error', (err) => {
      resolve({ available: false, error: err.message });
    });
    socket.connect(port, host);
  });
}

function checkHttpPort(host, port, path = '/') {
  return new Promise((resolve) => {
    const url = `http://${host}:${port}${path}`;
    const req = http.get(url, { timeout: 2000 }, (res) => {
      resolve({ available: true, statusCode: res.statusCode });
    });

    req.on('timeout', () => {
      req.destroy();
      resolve({ available: false, error: 'Request timeout' });
    });

    req.on('error', (err) => {
      resolve({ available: false, error: err.message });
    });
  });
}

async function checkService(service) {
  const host = 'localhost';
  
  if (service.type === 'tcp') {
    return await checkTcpPort(host, service.port);
  } else {
    return await checkHttpPort(host, service.port, service.path);
  }
}

async function main() {
  console.log('🔍 Checking backend dependencies...\n');

  const results = [];
  
  for (const service of services) {
    process.stdout.write(`Checking ${service.name} (${service.type}://localhost:${service.port})... `);
    const result = await checkService(service);
    results.push({ service, result });
    
    if (result.available) {
      const status = service.type === 'http' && result.statusCode ? ` (HTTP ${result.statusCode})` : '';
      console.log(`✓ Ready${status}`);
    } else {
      console.log(`✗ Not available: ${result.error || 'Unknown error'}`);
    }
  }

  console.log('\n' + '='.repeat(60));
  console.log('📊 Summary:');
  
  const ready = results.filter(r => r.result.available).length;
  const total = results.length;
  
  console.log(`  Available: ${ready}/${total} services`);
  
  const notReady = results.filter(r => !r.result.available);
  if (notReady.length > 0) {
    console.log('\n⚠️  Services NOT ready (these may block backend startup):');
    notReady.forEach(({ service, result }) => {
      console.log(`  - ${service.name}: ${result.error || 'Not accessible'}`);
    });
    
    console.log('\n💡 To start Docker services:');
    console.log('   cd urbo-cms\\backend\\docker');
    console.log('   docker-compose up -d');
    console.log('\n💡 Wait 1-2 minutes for all services to initialize, especially Keycloak.');
  } else {
    console.log('\n✅ All services are ready!');
    console.log('   If the backend is still not starting, check the backend logs for errors.');
  }
  
  console.log('='.repeat(60));
}

main().catch(console.error);
