/**
 * Example: Programmatic Usage of Broadcast Server
 *
 * This file demonstrates how to use the broadcast server
 * programmatically in your own Node.js applications.
 */

const BroadcastServer = require("./src/server");
const { io } = require("socket.io-client");

// ============================================
// Example 1: Starting Server Programmatically
// ============================================

async function startServer() {
  const server = new BroadcastServer(3001);
  await server.start();

  console.log("Server started on port 3001");

  // Server instance has access to:
  // - server.io (Socket.io instance)
  // - server.app (Express app)
  // - server.connectedClients (Map of connected clients)

  return server;
}

// ============================================
// Example 2: Creating a Custom Client
// ============================================

function createClient(username, serverUrl = "http://localhost:3001") {
  const socket = io(serverUrl);

  socket.on("connect", () => {
    console.log(`${username} connected!`);
    socket.emit("identify", username);
  });

  socket.on("broadcast", (data) => {
    console.log(`[${data.username}]: ${data.content}`);
  });

  socket.on("user-joined", (data) => {
    console.log(`${data.username} joined the chat`);
  });

  socket.on("user-left", (data) => {
    console.log(`${data.username} left the chat`);
  });

  // Method to send messages
  const sendMessage = (content) => {
    socket.emit("message", { content });
  };

  return { socket, sendMessage };
}

// ============================================
// Example 3: Bot Client
// ============================================

class BotClient {
  constructor(name, serverUrl = "http://localhost:3001") {
    this.name = name;
    this.socket = io(serverUrl);
    this.setupHandlers();
  }

  setupHandlers() {
    this.socket.on("connect", () => {
      console.log(`Bot ${this.name} connected`);
      this.socket.emit("identify", this.name);
    });

    this.socket.on("broadcast", (data) => {
      // Respond to specific messages
      if (data.content.toLowerCase().includes("hello bot")) {
        this.sendMessage(`Hello ${data.username}! I'm ${this.name}`);
      }
    });
  }

  sendMessage(content) {
    this.socket.emit("message", { content });
  }

  disconnect() {
    this.socket.disconnect();
  }
}

// ============================================
// Example 4: Automated Testing
// ============================================

async function runTest() {
  // Start server
  const server = await startServer();

  // Wait for server to be ready
  await new Promise((resolve) => setTimeout(resolve, 1000));

  // Create test clients
  const alice = createClient("Alice");
  const bob = createClient("Bob");

  // Wait for connections
  await new Promise((resolve) => setTimeout(resolve, 1000));

  // Send test messages
  alice.sendMessage("Hello everyone!");

  await new Promise((resolve) => setTimeout(resolve, 500));

  bob.sendMessage("Hi Alice!");

  // Cleanup after 5 seconds
  setTimeout(() => {
    alice.socket.disconnect();
    bob.socket.disconnect();
    server.shutdown();
  }, 5000);
}

// ============================================
// Example 5: Integration with Express Routes
// ============================================

function setupCustomRoutes(server) {
  // Add custom endpoint to broadcast from HTTP
  server.app.post("/api/broadcast", (req, res) => {
    const { username, message } = req.body;

    // Broadcast message to all connected clients
    server.io.emit("broadcast", {
      username: username || "System",
      content: message,
      timestamp: new Date(),
    });

    res.json({ success: true, message: "Broadcasted" });
  });

  // Add endpoint to get connected users
  server.app.get("/api/users", (req, res) => {
    const users = Array.from(server.connectedClients.values()).map(
      (client) => ({
        username: client.username,
        connectedAt: client.connectedAt,
      }),
    );

    res.json(users);
  });

  // Add endpoint to kick a user
  server.app.post("/api/kick/:socketId", (req, res) => {
    const { socketId } = req.params;
    const socket = server.io.sockets.sockets.get(socketId);

    if (socket) {
      socket.disconnect();
      res.json({ success: true, message: "User kicked" });
    } else {
      res.status(404).json({ success: false, message: "User not found" });
    }
  });
}

// ============================================
// Usage Examples
// ============================================

// Uncomment to run examples:

// Example 1: Start server
// startServer();

// Example 2: Create clients
// const client1 = createClient('User1');
// const client2 = createClient('User2');

// Example 3: Create bot
// const bot = new BotClient('HelperBot');

// Example 4: Run automated test
// runTest();

// Example 5: Start server with custom routes
// (async () => {
//   const server = await startServer();
//   setupCustomRoutes(server);
// })();

// ============================================
// Export for use in other files
// ============================================

module.exports = {
  startServer,
  createClient,
  BotClient,
  setupCustomRoutes,
};
