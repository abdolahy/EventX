const http = require('http');
const httpProxy = require('http-proxy');

const proxy = httpProxy.createProxyServer({});

const server = http.createServer((req, res) => {
  // Backend API
  if (req.url.startsWith('/api/') || req.url.startsWith('/auth/')) {
    proxy.web(req, res, { target: 'http://localhost:4000' }, (err) => {
      res.writeHead(502, { 'Content-Type': 'text/plain' });
      res.end('Backend unavailable');
    });
    return;
  }

  // WebSocket/Chat
  if (req.url.startsWith('/socket.io/')) {
    proxy.web(req, res, { target: 'http://localhost:4001' }, (err) => {
      res.writeHead(502, { 'Content-Type': 'text/plain' });
      res.end('Chat unavailable');
    });
    return;
  }

  // Everything else goes to frontend
  proxy.web(req, res, { target: 'http://localhost:3000' }, (err) => {
    res.writeHead(502, { 'Content-Type': 'text/plain' });
    res.end('Frontend unavailable');
  });
});

// Handle WebSocket upgrades
server.on('upgrade', (req, socket, head) => {
  if (req.url.startsWith('/socket.io/')) {
    proxy.ws(req, socket, head, { target: 'http://localhost:4001' });
  } else if (req.url.startsWith('/notifications/')) {
    proxy.ws(req, socket, head, { target: 'http://localhost:4000' });
  } else {
    proxy.ws(req, socket, head, { target: 'http://localhost:3000' });
  }
});

const PORT = 8080;
server.listen(PORT, () => {
  console.log(`🚀 Proxy server running on http://localhost:${PORT}`);
  console.log('📁 Frontend: http://localhost:3000 (via proxy)');
  console.log('🔌 Backend API: http://localhost:4000 (via proxy)');
  console.log('💬 Chat: http://localhost:4001 (via proxy)');
});
