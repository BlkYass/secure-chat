const WebSocket = require("ws");

const wss = new WebSocket.Server({ port: 8080 });
console.log("WebSocket server running on ws://localhost:8080");

const rooms = {}; // roomId -> Set of sockets

wss.on("connection", (ws) => {
  let currentRoom = null;

  ws.on("message", (msg) => {
    try {
      const data = JSON.parse(msg);
      if (data.type === "join") {
        const roomId = data.room;
        currentRoom = roomId;
        if (!rooms[roomId]) rooms[roomId] = new Set();
        rooms[roomId].add(ws);
        console.log(`Client joined room: ${roomId}`);
      } else if (data.type === "message" && currentRoom) {
        // broadcast to others in room
        rooms[currentRoom].forEach((client) => {
          if (client !== ws && client.readyState === WebSocket.OPEN) {
            client.send(JSON.stringify({ text: data.text }));
          }
        });
      }
    } catch (err) {
      console.error(err);
    }
  });

  ws.on("close", () => {
    if (currentRoom && rooms[currentRoom]) {
      rooms[currentRoom].delete(ws);
      if (rooms[currentRoom].size === 0) delete rooms[currentRoom];
    }
  });
});
