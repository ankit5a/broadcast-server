# 📡 Broadcast Server

A real-time broadcast server built with Node.js, Express, Socket.io, and MongoDB that enables multiple clients to communicate in real-time through WebSocket connections.

## 🌟 Features

- ✅ **Real-time messaging** - Instant message broadcasting to all connected clients
- ✅ **Multiple client support** - Handle unlimited concurrent connections
- ✅ **Message history** - Persistent storage using MongoDB
- ✅ **User identification** - Username-based identification system
- ✅ **Presence notifications** - Know when users join or leave
- ✅ **Auto-reconnection** - Automatic reconnection on connection loss
- ✅ **CLI interface** - Easy-to-use command-line tools
- ✅ **Health monitoring** - Built-in health check endpoints
- ✅ **Graceful shutdown** - Proper cleanup of resources

## 📋 Prerequisites

Before running this project, make sure you have:

- **Node.js** (v14 or higher)
- **MongoDB** (v4 or higher) - Running locally or accessible via connection string
- **npm** or **yarn** package manager

## 🚀 Installation

1. **Clone or extract the project**

   ```bash
   cd broadcast-server
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Configure environment variables**

   Copy the example environment file:

   ```bash
   cp .env.example .env
   ```

   Edit `.env` file with your settings:

   ```env
   PORT=3001
   HOST=localhost
   MONGODB_URI=mongodb://localhost:27017/broadcast-server
   CORS_ORIGIN=*
   ```

4. **Make CLI executable (Unix/Linux/Mac)**

   ```bash
   chmod +x bin/cli.js
   ```

5. **Install CLI globally (optional)**

   ```bash
   npm link
   ```

   This allows you to use `broadcast-server` command from anywhere.

## 🎯 Usage

### Starting the Server

**Method 1: Using CLI**

```bash
broadcast-server start
```

**Method 2: With custom port**

```bash
broadcast-server start --port 4000
```

**Method 3: Using npm**

```bash
npm start
```

**Method 4: Using node directly**

```bash
node src/index.js
```

### Connecting as a Client

**Open a new terminal and run:**

```bash
broadcast-server connect
```

**Connect to custom server URL:**

```bash
broadcast-server connect --url http://localhost:4000
```

### Check Server Status

```bash
broadcast-server status
```

### Get Information

```bash
broadcast-server info
```

## 💬 How to Use

1. **Start the server** in one terminal:

   ```bash
   broadcast-server start
   ```

2. **Connect multiple clients** in separate terminals:

   ```bash
   # Terminal 2
   broadcast-server connect

   # Terminal 3
   broadcast-server connect

   # Terminal 4
   broadcast-server connect
   ```

3. **Enter your username** when prompted

4. **Type messages** and press Enter to broadcast to all connected clients

5. **Press Ctrl+C** to disconnect

## 📁 Project Structure

```
broadcast-server/
├── bin/
│   └── cli.js              # CLI entry point
├── src/
│   ├── config/
│   │   └── database.js     # MongoDB configuration
│   ├── models/
│   │   └── Message.js      # Message schema
│   ├── server.js           # Main server logic
│   ├── client.js           # CLI client implementation
│   └── index.js            # Application entry point
├── .env                    # Environment variables
├── .env.example            # Environment template
├── .gitignore              # Git ignore rules
├── package.json            # Project dependencies
└── README.md               # Documentation
```

## 🔧 Configuration

### Environment Variables

| Variable      | Description               | Default                                      |
| ------------- | ------------------------- | -------------------------------------------- |
| `PORT`        | Server port               | `3001`                                       |
| `HOST`        | Server host               | `localhost`                                  |
| `MONGODB_URI` | MongoDB connection string | `mongodb://localhost:27017/broadcast-server` |
| `CORS_ORIGIN` | CORS allowed origins      | `*`                                          |

### MongoDB Setup

**Option 1: Local MongoDB**

```bash
# Install MongoDB (Ubuntu/Debian)
sudo apt-get install mongodb

# Start MongoDB
sudo systemctl start mongodb

# Check status
sudo systemctl status mongodb
```

**Option 2: MongoDB Atlas (Cloud)**

1. Create account at [mongodb.com/atlas](https://www.mongodb.com/atlas)
2. Create a cluster
3. Get connection string
4. Update `MONGODB_URI` in `.env`

**Option 3: Docker**

```bash
docker run -d -p 27017:27017 --name mongodb mongo:latest
```

## 🌐 API Endpoints

### Health Check

```
GET /health
```

Returns server health status and connected clients count.

**Response:**

```json
{
  "status": "OK",
  "connectedClients": 3,
  "timestamp": "2024-01-30T10:30:00.000Z"
}
```

### Get Message History

```
GET /messages?limit=50
```

Retrieves recent messages from the database.

**Response:**

```json
[
  {
    "_id": "507f1f77bcf86cd799439011",
    "username": "John",
    "content": "Hello everyone!",
    "timestamp": "2024-01-30T10:30:00.000Z",
    "socketId": "abc123"
  }
]
```

## 🔌 WebSocket Events

### Client → Server

| Event      | Payload               | Description         |
| ---------- | --------------------- | ------------------- |
| `identify` | `username: string`    | Set client username |
| `message`  | `{ content: string }` | Send a message      |

### Server → Client

| Event          | Payload                            | Description              |
| -------------- | ---------------------------------- | ------------------------ |
| `broadcast`    | `{ username, content, timestamp }` | Broadcasted message      |
| `user-joined`  | `{ username, timestamp }`          | User joined notification |
| `user-left`    | `{ username, timestamp }`          | User left notification   |
| `client-count` | `{ count, clients[] }`             | Connected clients update |
| `error`        | `{ message }`                      | Error notification       |

## 🧪 Testing

### Test with Multiple Clients

1. Start server:

   ```bash
   broadcast-server start
   ```

2. Open 3-4 terminal windows and connect:

   ```bash
   broadcast-server connect
   ```

3. Send messages from different clients and verify all receive them

### Test Reconnection

1. Connect a client
2. Stop the server (Ctrl+C)
3. Restart the server
4. Client should automatically reconnect

## 🐛 Troubleshooting

### MongoDB Connection Issues

**Problem:** Cannot connect to MongoDB

```
Error: connect ECONNREFUSED 127.0.0.1:27017
```

**Solutions:**

- Ensure MongoDB is running: `sudo systemctl status mongodb`
- Check MongoDB URI in `.env`
- Try connecting: `mongo` (or `mongosh` for newer versions)

### Port Already in Use

**Problem:** Port 3001 is already in use

```
Error: listen EADDRINUSE :::3001
```

**Solutions:**

- Use different port: `broadcast-server start --port 4000`
- Kill process using port: `lsof -ti:3001 | xargs kill -9`

### CLI Command Not Found

**Problem:** `broadcast-server: command not found`

**Solutions:**

- Run: `npm link` in project directory
- Use full path: `node bin/cli.js start`
- Use npm scripts: `npm start`

## 🚀 Deployment

### Using PM2 (Production)

```bash
# Install PM2
npm install -g pm2

# Start server
pm2 start src/index.js --name broadcast-server

# View logs
pm2 logs broadcast-server

# Stop server
pm2 stop broadcast-server

# Restart server
pm2 restart broadcast-server
```

### Using Docker

Create `Dockerfile`:

```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
EXPOSE 3001
CMD ["node", "src/index.js"]
```

Build and run:

```bash
docker build -t broadcast-server .
docker run -p 3001:3001 --env-file .env broadcast-server
```

## 🔒 Security Considerations

- ✅ Use environment variables for sensitive data
- ✅ Implement rate limiting for production
- ✅ Use HTTPS in production
- ✅ Validate and sanitize user input
- ✅ Implement authentication for production use
- ✅ Set appropriate CORS origins

## 📈 Future Enhancements

- [ ] User authentication and authorization
- [ ] Private messaging between users
- [ ] Chat rooms/channels
- [ ] File sharing capabilities
- [ ] Message encryption
- [ ] Typing indicators
- [ ] Message reactions
- [ ] User profiles
- [ ] Admin panel
- [ ] Rate limiting
- [ ] Message search functionality

## 🤝 Contributing

Contributions are welcome! Feel free to:

- Report bugs
- Suggest features
- Submit pull requests

## 📝 License

This project is open source and available under the MIT License.

## 📞 Support

If you encounter any issues or have questions:

1. Check the troubleshooting section
2. Review closed issues on GitHub
3. Open a new issue with details

## 🙏 Acknowledgments

Built with:

- [Node.js](https://nodejs.org/)
- [Express](https://expressjs.com/)
- [Socket.io](https://socket.io/)
- [MongoDB](https://www.mongodb.com/)
- [Commander.js](https://github.com/tj/commander.js/)
- [Chalk](https://github.com/chalk/chalk)

---

**Happy Broadcasting! 📡✨**
