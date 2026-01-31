require("dotenv").config();
const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const connectDB = require("./config/database");
const Message = require("./models/Message");

class BroadcastServer {
  constructor(port = process.env.PORT || 3001) {
    this.port = port;
    this.app = express();
    this.server = http.createServer(this.app);
    this.io = new Server(this.server, {
      cors: {
        origin: process.env.CORS_ORIGIN || "*",
        methods: ["GET", "POST"],
      },
    });
    this.connectedClients = new Map();

    this.setupMiddleware();
    this.setupRoutes();
    this.setupSocketHandlers();
  }

  setupMiddleware() {
    this.app.use(express.json());
    this.app.use(express.static("public"));
  }

  setupRoutes() {
    // Health check endpoint
    this.app.get("/health", (req, res) => {
      res.json({
        status: "OK",
        connectedClients: this.connectedClients.size,
        timestamp: new Date().toISOString(),
      });
    });

    // Get message history
    this.app.get("/messages", async (req, res) => {
      try {
        const limit = parseInt(req.query.limit) || 50;
        const messages = await Message.find()
          .sort({ timestamp: -1 })
          .limit(limit);
        res.json(messages.reverse());
      } catch (error) {
        res.status(500).json({ error: error.message });
      }
    });

    // Root endpoint
    this.app.get("/", (req, res) => {
      res.send(`
        <!DOCTYPE html>
        <html>
        <head>
          <title>Broadcast Server</title>
          <style>
            body { font-family: Arial, sans-serif; max-width: 800px; margin: 50px auto; padding: 20px; }
            .status { background: #e8f5e9; padding: 15px; border-radius: 5px; margin-bottom: 20px; }
            .info { background: #f5f5f5; padding: 15px; border-radius: 5px; }
            code { background: #333; color: #fff; padding: 2px 6px; border-radius: 3px; }
          </style>
        </head>
        <body>
          <h1>🚀 Broadcast Server Running</h1>
          <div class="status">
            <p><strong>Status:</strong> ✅ Active</p>
            <p><strong>Connected Clients:</strong> ${this.connectedClients.size}</p>
            <p><strong>Port:</strong> ${this.port}</p>
          </div>
          <div class="info">
            <h2>How to Connect</h2>
            <p>Use the CLI client:</p>
            <p><code>broadcast-server connect</code></p>
            <p>Or connect programmatically to: <code>http://localhost:${this.port}</code></p>
          </div>
        </body>
        </html>
      `);
    });
  }

  setupSocketHandlers() {
    this.io.on("connection", (socket) => {
      console.log(`✅ Client connected: ${socket.id}`);

      // Store client information
      this.connectedClients.set(socket.id, {
        id: socket.id,
        connectedAt: new Date(),
        username: "Anonymous",
      });

      // Broadcast client count to all clients
      this.broadcastClientCount();

      // Handle client identification
      socket.on("identify", (username) => {
        const client = this.connectedClients.get(socket.id);
        if (client) {
          client.username = username;
          console.log(`👤 Client ${socket.id} identified as: ${username}`);

          // Notify others about new user
          socket.broadcast.emit("user-joined", {
            username,
            timestamp: new Date(),
          });
        }
      });

      // Handle incoming messages
      socket.on("message", async (data) => {
        try {
          const client = this.connectedClients.get(socket.id);
          const username = client ? client.username : "Anonymous";

          const messageData = {
            username,
            content: data.content || data,
            timestamp: new Date(),
            socketId: socket.id,
          };

          // Save message to database
          const message = new Message(messageData);
          await message.save();

          console.log(`📨 Message from ${username}: ${messageData.content}`);

          // Broadcast to all clients (including sender)
          this.io.emit("broadcast", {
            id: message._id,
            username: messageData.username,
            content: messageData.content,
            timestamp: messageData.timestamp,
            isOwn: false, // will be set to true on client side for sender
          });
        } catch (error) {
          console.error("Error handling message:", error);
          socket.emit("error", { message: "Failed to send message" });
        }
      });

      // Handle disconnection
      socket.on("disconnect", () => {
        const client = this.connectedClients.get(socket.id);
        const username = client ? client.username : "Anonymous";

        console.log(`❌ Client disconnected: ${socket.id} (${username})`);

        // Remove from connected clients
        this.connectedClients.delete(socket.id);

        // Notify others about user leaving
        socket.broadcast.emit("user-left", {
          username,
          timestamp: new Date(),
        });

        // Broadcast updated client count
        this.broadcastClientCount();
      });

      // Handle errors
      socket.on("error", (error) => {
        console.error(`Socket error for ${socket.id}:`, error);
      });
    });
  }

  broadcastClientCount() {
    this.io.emit("client-count", {
      count: this.connectedClients.size,
      clients: Array.from(this.connectedClients.values()).map((c) => ({
        username: c.username,
        connectedAt: c.connectedAt,
      })),
    });
  }

  async start() {
    try {
      // Connect to MongoDB
      await connectDB();

      // Start server
      this.server.listen(this.port, () => {
        console.log("\n" + "=".repeat(50));
        console.log("🚀 BROADCAST SERVER STARTED");
        console.log("=".repeat(50));
        console.log(`📡 Server listening on port: ${this.port}`);
        console.log(`🌐 URL: http://localhost:${this.port}`);
        console.log(`💾 Database: ${process.env.MONGODB_URI}`);
        console.log("=".repeat(50) + "\n");
      });

      // Graceful shutdown
      process.on("SIGTERM", () => this.shutdown());
      process.on("SIGINT", () => this.shutdown());
    } catch (error) {
      console.error("Failed to start server:", error);
      process.exit(1);
    }
  }

  async shutdown() {
    console.log("\n🛑 Shutting down server...");

    // Close all socket connections
    this.io.close(() => {
      console.log("✅ All socket connections closed");
    });

    // Close HTTP server
    this.server.close(() => {
      console.log("✅ HTTP server closed");
    });

    // Close database connection
    const mongoose = require("mongoose");
    await mongoose.connection.close();
    console.log("✅ Database connection closed");

    console.log("👋 Server shutdown complete\n");
    process.exit(0);
  }
}

module.exports = BroadcastServer;

// If running directly (not imported)
if (require.main === module) {
  const server = new BroadcastServer();
  server.start();
}
