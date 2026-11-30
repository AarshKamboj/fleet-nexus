const http = require('http');

const targets = [
  { host: '127.0.0.1', port: 3001 },
  { host: '127.0.0.1', port: 3002 },
  { host: '127.0.0.1', port: 3003 },
];

let currentIndex = 0;

const server = http.createServer((clientReq, clientRes) => {
  const target = targets[currentIndex];
  currentIndex = (currentIndex + 1) % targets.length;

  console.log(`[Load Balancer :8000] Routing ${clientReq.method} ${clientReq.url} -> :${target.port}`);

  const proxyReq = http.request(
    {
      hostname: target.host,
      port: target.port,
      path: clientReq.url,
      method: clientReq.method,
      headers: { ...clientReq.headers, host: clientReq.headers.host },
    },
    (proxyRes) => {
      clientRes.writeHead(proxyRes.statusCode, proxyRes.headers);
      proxyRes.pipe(clientRes, { end: true });
    }
  );

  proxyReq.on('error', () => {
    clientRes.writeHead(502, { 'Content-Type': 'application/json' });
    clientRes.end(JSON.stringify({ error: `Upstream instance :${target.port} unavailable` }));
  });

  clientReq.pipe(proxyReq, { end: true });
});

server.listen(8000, () => {
  console.log('Round-Robin Load Balancer listening on http://localhost:8000');
});