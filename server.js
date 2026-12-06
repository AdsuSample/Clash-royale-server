const WebSocket = require('ws');
const wss = new WebSocket.Server({ port: process.env.PORT || 8080 });
const rooms = {};

wss.on('connection', (ws) => {
  let currentRoom = null;

  ws.on('message', (msg) => {
    const data = JSON.parse(msg);

    if (data.type === 'join') {
      currentRoom = data.room;
      if (!rooms[currentRoom]) rooms[currentRoom] = [];

      if (rooms[currentRoom].length < 2) {
        const role = rooms[currentRoom].length + 1;
        rooms[currentRoom].push(ws);
        ws.send(JSON.stringify({ type: 'init', role }));

        if (rooms[currentRoom].length === 2) {
          rooms[currentRoom].forEach(c => c.send(JSON.stringify({ type: 'start' })));
        }
      }
    } else if (currentRoom && rooms[currentRoom]) {
      rooms[currentRoom].forEach(c => {
        if (c !== ws && c.readyState === WebSocket.OPEN) {
          c.send(JSON.stringify(data));
        }
      });
    }
  });

  ws.on('close', () => {
    if (currentRoom && rooms[currentRoom]) {
      rooms[currentRoom] = rooms[currentRoom].filter(c => c !== ws);
      rooms[currentRoom].forEach(c => c.send(JSON.stringify({ type: 'leave' })));
    }
  });
});

console.log('Server running');
