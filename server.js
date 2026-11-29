/**
 * NAWAABS THE ARABIAN RESTAURANT - Production Node.js Server
 * Arundelpet, Guntur, AP 522002 · Ph: 078427 28447
 * 
 * Features:
 * - Dynamic QR Table Routing: /table/:tableId -> customer.html?table=:tableId
 * - Clean Role Routes: /customer, /reception, /chef, /admin
 * - Integrated Server-Sent Events (SSE) Live Broadcast for Multi-Device Network Sync
 * - State Persistence in data/nawaabs_state.json across restarts
 * - Auto-detects local Wi-Fi IP address for easy mobile ordering
 * - Zero external npm dependencies (pure built-in Node modules)
 */

const http = require('http');
const fs = require('fs');
const path = require('path');
const url = require('url');
const os = require('os');

const PORT = process.env.PORT || 3000;
const BASE_DIR = __dirname;
const DATA_DIR = path.join(BASE_DIR, 'data');
const STATE_FILE = path.join(DATA_DIR, 'nawaabs_state.json');

// Ensure data folder exists
if (!fs.existsSync(DATA_DIR)) {
  try { fs.mkdirSync(DATA_DIR, { recursive: true }); } catch (e) {}
}

// Memory cache of DB state for fast initial loads
let serverState = null;
if (fs.existsSync(STATE_FILE)) {
  try {
    serverState = JSON.parse(fs.readFileSync(STATE_FILE, 'utf-8'));
    console.log('✓ Loaded existing restaurant state from disk (' + (serverState.orders ? serverState.orders.length : 0) + ' orders)');
  } catch (e) {
    serverState = null;
  }
}

// Active SSE client connections for real-time live sync across devices
const sseClients = new Set();

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.webp': 'image/webp'
};

function serveFile(res, filePath) {
  fs.readFile(filePath, (err, data) => {
    if (err) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('404 Not Found');
      return;
    }
    const ext = path.extname(filePath).toLowerCase();
    const mime = MIME_TYPES[ext] || 'application/octet-stream';
    res.writeHead(200, { 'Content-Type': mime });
    res.end(data);
  });
}

function getLocalIpAddresses() {
  const interfaces = os.networkInterfaces();
  const addresses = [];
  for (const name of Object.keys(interfaces)) {
    for (const net of interfaces[name]) {
      if (net.family === 'IPv4' && !net.internal) {
        addresses.push(net.address);
      }
    }
  }
  return addresses;
}

const server = http.createServer((req, res) => {
  const parsedUrl = url.parse(req.url, true);
  let pathname = parsedUrl.pathname;

  // Global CORS headers (allows any device or local client)
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.writeHead(200);
    res.end();
    return;
  }

  // 1. Live SSE Stream Endpoint for cross-device real-time sync
  if (pathname === '/api/events') {
    res.writeHead(200, {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      'Connection': 'keep-alive'
    });
    res.write('data: {"type":"CONNECTED","time":' + Date.now() + '}\n\n');
    sseClients.add(res);

    req.on('close', () => {
      sseClients.delete(res);
    });
    return;
  }

  // 2. Fetch current persisted state on device connection
  if (pathname === '/api/state' && req.method === 'GET') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ success: true, state: serverState }));
    return;
  }

  // 3. Broadcast message POST endpoint (called when orders/menu change)
  if (pathname === '/api/broadcast' && req.method === 'POST') {
    let body = '';
    req.on('data', chunk => { body += chunk; });
    req.on('end', () => {
      try {
        const payload = JSON.parse(body);
        if (payload.state) {
          serverState = payload.state;
          // Persist to disk asynchronously
          fs.writeFile(STATE_FILE, JSON.stringify(serverState, null, 2), () => {});
        }

        const msg = `data: ${JSON.stringify(payload)}\n\n`;
        sseClients.forEach(client => {
          try { client.write(msg); } catch (e) {}
        });

        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ success: true, count: sseClients.size }));
      } catch (err) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Invalid JSON' }));
      }
    });
    return;
  }

  // 4. Dynamic Table QR URL Routing: /table/:tableId -> /customer.html?table=:tableId
  const tableMatch = pathname.match(/^\/table\/([A-Za-z0-9_-]+)/i);
  if (tableMatch) {
    let tableId = tableMatch[1].toUpperCase();
    if (!tableId.startsWith('T')) tableId = 'T' + tableId.padStart(2, '0');
    res.writeHead(302, { 'Location': `/customer.html?table=${tableId}` });
    res.end();
    return;
  }

  // 5. Clean Route Aliases
  if (pathname === '/' || pathname === '/index') {
    return serveFile(res, path.join(BASE_DIR, 'index.html'));
  }
  if (pathname === '/customer') {
    return serveFile(res, path.join(BASE_DIR, 'customer.html'));
  }
  if (pathname === '/reception') {
    return serveFile(res, path.join(BASE_DIR, 'reception.html'));
  }
  if (pathname === '/chef') {
    return serveFile(res, path.join(BASE_DIR, 'chef.html'));
  }
  if (pathname === '/admin') {
    return serveFile(res, path.join(BASE_DIR, 'admin.html'));
  }

  // 6. Static File Serving with Directory Traversal Protection
  const safePath = path.normalize(path.join(BASE_DIR, pathname));
  if (!safePath.startsWith(BASE_DIR)) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }

  fs.stat(safePath, (err, stats) => {
    if (err || !stats.isFile()) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('404 Not Found');
    } else {
      serveFile(res, safePath);
    }
  });
});

server.listen(PORT, '0.0.0.0', () => {
  const ips = getLocalIpAddresses();
  const primaryIp = ips[0] || 'localhost';

  console.log(`================================================================`);
  console.log(`🕌 NAWAABS THE ARABIAN RESTAURANT - SMART DINING SYSTEM`);
  console.log(`📍 Arundelpet, Guntur, AP · Ph: 078427 28447`);
  console.log(`📡 Multi-Device Real-Time Sync Online`);
  console.log(`----------------------------------------------------------------`);
  console.log(`💻 Local Computer:     http://localhost:${PORT}`);
  if (ips.length > 0) {
    console.log(`📱 Phone / Tablet URL: http://${primaryIp}:${PORT}  <-- Scan & Open!`);
  }
  console.log(`----------------------------------------------------------------`);
  console.log(`🔗 Fast Portals:`);
  console.log(`- Portal Home:        http://${primaryIp}:${PORT}`);
  console.log(`- Customer Table 07:  http://${primaryIp}:${PORT}/table/T07`);
  console.log(`- Reception Desk POS: http://${primaryIp}:${PORT}/reception`);
  console.log(`- Kitchen KDS:        http://${primaryIp}:${PORT}/chef`);
  console.log(`- Owner Admin Panel:  http://${primaryIp}:${PORT}/admin`);
  console.log(`================================================================`);
});
