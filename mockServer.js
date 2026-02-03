import http from 'http';

const server = http.createServer((req, res) => {
  if (req.method === 'POST' && req.url === '/device/real/query') {
    let body = '';
    req.on('data', chunk => {
      body += chunk.toString();
    });
    req.on('end', () => {
      try {
        const { sn_list } = JSON.parse(body);
        const data = sn_list.map(sn => ({
          sn,
          power: `${(Math.random() * 5).toFixed(2)} kW`,
          status: Math.random() > 0.1 ? 'Online' : 'Offline',
          last_updated: new Date().toISOString(),
        }));
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ data }));
      } catch (error) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Invalid request' }));
      }
    });
  } else {
    res.writeHead(404, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'Not found' }));
  }
});

server.listen(3000, () => {
  console.log('Mock server running at http://localhost:3000');
});
