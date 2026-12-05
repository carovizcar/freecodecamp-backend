
import http from 'http';
import fs from 'fs';
import { WebSocketServer } from 'ws';

const PORT = 3001;

// Crear el servidor HTTP
const server = http.createServer((req, res) => {
  fs.readFile('./public/index.html', (err, data) => {
    if (err) {
      res.writeHead(500, { 'Content-Type': 'text/plain' });
      res.end('Error loading page');
      return;
    }

    res.writeHead(200, { 'Content-Type': 'text/html' });
    res.end(data);
  });
});

// Crear el servidor WebSocket
const wss = new WebSocketServer({ server });

// Función para enviar mensajes a todos los clientes conectados
function broadcast(message) {
  const data = JSON.stringify(message);

  wss.clients.forEach((client) => {
    if (client.readyState === 1) {
      client.send(data);
    }
  });
}

// Manejar conexiones
wss.on('connection', (socket, req) => {
  const username = new URL(req.url, 'http://localhost')
    .searchParams.get('username');

  // Avisar que un usuario ingresó
  broadcast({
    type: 'system',
    text: `${username} joined`
  });

  // Recibir y distribuir mensajes
  socket.on('message', (message) => {
    const { username, text } = JSON.parse(message.toString());

    broadcast({
      type: 'chat',
      username,
      text
    });
  });

  // Avisar que un usuario salió
  socket.on('close', () => {
    broadcast({
      type: 'system',
      text: `${username} left`
    });
  });
});

// Iniciar servidor
server.listen(PORT, () => {
  console.log('Chat server running at http://localhost:3001');
});
