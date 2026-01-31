#!/usr/bin/env node

const { Command } = require("commander");
const BroadcastServer = require("../src/server");
const BroadcastClient = require("../src/client");
const chalk = require("chalk");
const packageJson = require("../package.json");

const program = new Command();

program
  .name("broadcast-server")
  .description("A real-time broadcast server using WebSockets")
  .version(packageJson.version);

// Start server command
program
  .command("start")
  .description("Start the broadcast server")
  .option(
    "-p, --port <port>",
    "Port to run the server on",
    process.env.PORT || "3001",
  )
  .action(async (options) => {
    try {
      console.log(chalk.blue("\n🚀 Starting Broadcast Server...\n"));

      const server = new BroadcastServer(parseInt(options.port));
      await server.start();
    } catch (error) {
      console.error(chalk.red("Failed to start server:"), error.message);
      process.exit(1);
    }
  });

// Connect client command
program
  .command("connect")
  .description("Connect to the broadcast server as a client")
  .option(
    "-u, --url <url>",
    "Server URL to connect to",
    "http://localhost:3001",
  )
  .action(async (options) => {
    try {
      const client = new BroadcastClient(options.url);
      await client.connect();
    } catch (error) {
      console.error(chalk.red("Failed to connect:"), error.message);
      process.exit(1);
    }
  });

// Status command
program
  .command("status")
  .description("Check server status")
  .option("-u, --url <url>", "Server URL to check", "http://localhost:3001")
  .action(async (options) => {
    try {
      const fetch = (await import("node-fetch")).default;
      const response = await fetch(`${options.url}/health`);

      if (response.ok) {
        const data = await response.json();
        console.log(chalk.green("\n✅ Server is running\n"));
        console.log(chalk.cyan("Server Status:"));
        console.log(chalk.gray("─".repeat(40)));
        console.log(chalk.white(`Status: ${data.status}`));
        console.log(chalk.white(`Connected Clients: ${data.connectedClients}`));
        console.log(
          chalk.white(
            `Timestamp: ${new Date(data.timestamp).toLocaleString()}`,
          ),
        );
        console.log(chalk.gray("─".repeat(40) + "\n"));
      } else {
        console.log(chalk.red("❌ Server is not responding properly"));
      }
    } catch (error) {
      console.log(chalk.red("❌ Cannot reach server"));
      console.log(chalk.gray(`Error: ${error.message}\n`));
    }
  });

// Info command
program
  .command("info")
  .description("Display information about the broadcast server")
  .action(() => {
    console.log(chalk.blue("\n" + "=".repeat(50)));
    console.log(chalk.blue.bold("📡 BROADCAST SERVER"));
    console.log(chalk.blue("=".repeat(50) + "\n"));

    console.log(chalk.cyan("Description:"));
    console.log(chalk.white("  A real-time broadcast server using WebSockets"));
    console.log(
      chalk.white("  that allows multiple clients to communicate.\n"),
    );

    console.log(chalk.cyan("Features:"));
    console.log(chalk.white("  ✓ Real-time messaging"));
    console.log(chalk.white("  ✓ Multiple client support"));
    console.log(chalk.white("  ✓ Message history (MongoDB)"));
    console.log(chalk.white("  ✓ User presence notifications"));
    console.log(chalk.white("  ✓ Auto-reconnection"));
    console.log(chalk.white("  ✓ Graceful error handling\n"));

    console.log(chalk.cyan("Commands:"));
    console.log(chalk.white("  start    - Start the broadcast server"));
    console.log(chalk.white("  connect  - Connect as a client"));
    console.log(chalk.white("  status   - Check server status"));
    console.log(chalk.white("  info     - Show this information\n"));

    console.log(chalk.cyan("Examples:"));
    console.log(chalk.gray("  $ broadcast-server start"));
    console.log(chalk.gray("  $ broadcast-server start --port 4000"));
    console.log(chalk.gray("  $ broadcast-server connect"));
    console.log(
      chalk.gray("  $ broadcast-server connect --url http://localhost:4000"),
    );
    console.log(chalk.gray("  $ broadcast-server status\n"));

    console.log(chalk.blue("=".repeat(50) + "\n"));
  });

program.parse(process.argv);

// Show help if no command provided
if (!process.argv.slice(2).length) {
  program.outputHelp();
}
