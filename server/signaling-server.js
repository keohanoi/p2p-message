const WebSocket = require('ws');

const port = process.env.PORT || 8080;
const wss = new WebSocket.Server({ port });

const connectedUsers = new Map();

wss.on('connection', (ws) => {
  console.log('Client connected');
  
  ws.on('message', (message) => {
    try {
      const data = JSON.parse(message);
      
      switch (data.type) {
        case 'register':
          connectedUsers.set(ws, { userId: data.userId, ws });
          console.log(`User registered: ${data.userId}`);
          
          // Send list of online users to the new client
          const onlineUsers = Array.from(connectedUsers.values()).map(user => user.userId);
          ws.send(JSON.stringify({ type: 'users-list', users: onlineUsers }));
          
          // Broadcast user joined to all other clients
          wss.clients.forEach((client) => {
            if (client !== ws && client.readyState === WebSocket.OPEN) {
              client.send(JSON.stringify({ type: 'user-joined', userId: data.userId }));
            }
          });
          break;
          
        case 'message':
          if (data.targetUserId) {
            // Send to specific user
            const targetUser = Array.from(connectedUsers.values()).find(user => user.userId === data.targetUserId);
            if (targetUser && targetUser.ws.readyState === WebSocket.OPEN) {
              targetUser.ws.send(JSON.stringify({
                type: 'message',
                message: data.message,
                userId: data.userId,
                targetUserId: data.targetUserId
              }));
            }
          } else {
            // Broadcast to all other connected clients
            wss.clients.forEach((client) => {
              if (client !== ws && client.readyState === WebSocket.OPEN) {
                client.send(JSON.stringify(data));
              }
            });
          }
          break;
          
        default:
          // Broadcast any other message type
          wss.clients.forEach((client) => {
            if (client !== ws && client.readyState === WebSocket.OPEN) {
              client.send(message);
            }
          });
          break;
      }
    } catch (error) {
      console.error('Error handling message:', error);
    }
  });

  ws.on('close', () => {
    const userData = connectedUsers.get(ws);
    if (userData) {
      console.log(`User disconnected: ${userData.userId}`);
      connectedUsers.delete(ws);
      
      // Broadcast user left to all other clients
      wss.clients.forEach((client) => {
        if (client.readyState === WebSocket.OPEN) {
          client.send(JSON.stringify({ type: 'user-left', userId: userData.userId }));
        }
      });
    }
  });
});

console.log(`Signaling server running on ws://localhost:${port}`);