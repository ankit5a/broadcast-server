const { io } = require("socket.io-client");
const readline = require("readline");
const chalk = require("chalk");

class BroadcastClient {
  constructor(serverUrl = "http://localhost:3001") {
    this.serverUrl = serverUrl;
    this.socket = null;
    this.username = null;
    this.rl = null;
    this.isConnected = false;
  }

  async connect() {
    try {
      console.log(
        chalk.yellow(`\n🔌 Connecting to server: ${this.serverUrl}...\n`),
      );

      // Ask for username
      this.username = await this.promptUsername();

      // Connect to server
      this.socket = io(this.serverUrl, {
        reconnection: true,
        reconnectionDelay: 1000,
        reconnectionAttempts: 5,
      });

      this.setupSocketHandlers();
      this.setupReadline();
    } catch (error) {
      console.error(chalk.red("Failed to connect:"), error.message);
      process.exit(1);
    }
  }

  promptUsername() {
    return new Promise((resolve) => {
      const rl = readline.createInterface({
        input: process.stdin,
        output: process.stdout,
      });

      rl.question(chalk.cyan("Enter your username: "), (username) => {
        rl.close();
        resolve(username.trim() || "Anonymous");
      });
    });
  }

  setupSocketHandlers() {
    if (!this.socket) return; // Add null check

    // Connection successful
    this.socket.on("connect", () => {
      this.isConnected = true;
      console.log(chalk.green("✅ Connected to server!"));
      console.log(chalk.gray(`Socket ID: ${this.socket?.id}\n`)); // Use optional chaining

      // Identify with username
      this.socket?.emit("identify", this.username);

      console.log(chalk.yellow("=".repeat(50)));
      console.log(chalk.yellow("Type your message and press Enter to send"));
      console.log(chalk.yellow("Press Ctrl+C to exit"));
      console.log(chalk.yellow("=".repeat(50) + "\n"));

      this.showPrompt();
    });

    // Receive broadcasted messages
    this.socket.on("broadcast", (data) => {
      this.clearLine();

      const timestamp = new Date(data.timestamp).toLocaleTimeString();
      const isOwn = data.username === this.username;

      if (isOwn) {
        console.log(chalk.blue(`[${timestamp}] You: ${data.content}`));
      } else {
        console.log(
          chalk.green(`[${timestamp}] ${data.username}: ${data.content}`),
        );
      }

      this.showPrompt();
    });

    // User joined notification
    this.socket.on("user-joined", (data) => {
      this.clearLine();
      console.log(chalk.yellow(`👋 ${data.username} joined the chat`));
      this.showPrompt();
    });

    // User left notification
    this.socket.on("user-left", (data) => {
      this.clearLine();
      console.log(chalk.yellow(`👋 ${data.username} left the chat`));
      this.showPrompt();
    });

    // Client count update
    this.socket.on("client-count", (data) => {
      // Optionally display connected clients count
      // console.log(chalk.gray(`Connected clients: ${data.count}`));
    });

    // Connection error
    this.socket.on("connect_error", (error) => {
      console.error(chalk.red("❌ Connection error:"), error.message);
    });

    // Disconnection
    this.socket.on("disconnect", (reason) => {
      this.isConnected = false;
      console.log(chalk.red(`\n❌ Disconnected from server: ${reason}`));

      if (reason === "io server disconnect") {
        // Server disconnected, try to reconnect
        console.log(chalk.yellow("Attempting to reconnect..."));
      }
    });

    // Reconnection attempts
    this.socket.on("reconnect_attempt", (attemptNumber) => {
      console.log(chalk.yellow(`🔄 Reconnection attempt ${attemptNumber}...`));
    });

    // Reconnected
    this.socket.on("reconnect", (attemptNumber) => {
      console.log(
        chalk.green(`✅ Reconnected after ${attemptNumber} attempts`),
      );
      this.socket?.emit("identify", this.username);
      this.showPrompt();
    });

    // Failed to reconnect
    this.socket.on("reconnect_failed", () => {
      console.log(chalk.red("❌ Failed to reconnect to server"));
      this.disconnect();
    });

    // Server error
    this.socket.on("error", (error) => {
      this.clearLine();
      console.error(chalk.red("Server error:"), error.message);
      this.showPrompt();
    });
  }

  setupReadline() {
    this.rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout,
      prompt: "",
    });

    this.rl.on("line", (input) => {
      const message = input.trim();

      if (message) {
        if (!this.isConnected) {
          console.log(
            chalk.red("❌ Not connected to server. Cannot send message."),
          );
        } else {
          // Send message to server
          this.socket?.emit("message", {
            content: message,
            timestamp: new Date(),
          });
        }
      }

      this.showPrompt();
    });

    this.rl.on("close", () => {
      this.disconnect();
    });

    // Handle Ctrl+C
    process.on("SIGINT", () => {
      this.disconnect();
    });
  }

  showPrompt() {
    if (this.rl && this.isConnected) {
      this.rl.setPrompt(chalk.cyan(`${this.username}> `));
      this.rl.prompt();
    }
  }

  clearLine() {
    if (this.rl) {
      readline.clearLine(process.stdout, 0);
      readline.cursorTo(process.stdout, 0);
    }
  }

  disconnect() {
    console.log(chalk.yellow("\n\n👋 Disconnecting..."));

    if (this.socket) {
      this.socket.disconnect();
    }

    if (this.rl) {
      this.rl.close();
    }

    console.log(chalk.green("✅ Disconnected successfully\n"));
    process.exit(0);
  }
}

module.exports = BroadcastClient;
