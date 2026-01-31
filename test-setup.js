#!/usr/bin/env node

const chalk = require("chalk");

console.log(chalk.blue("\n🔍 Running Setup Tests...\n"));

// Test 1: Check Node.js version
console.log(chalk.cyan("1. Checking Node.js version..."));
const nodeVersion = process.version;
const majorVersion = parseInt(nodeVersion.slice(1).split(".")[0]);

if (majorVersion >= 14) {
  console.log(chalk.green(`   ✅ Node.js ${nodeVersion} (OK)\n`));
} else {
  console.log(chalk.red(`   ❌ Node.js ${nodeVersion} (Need v14+)\n`));
}

// Test 2: Check MongoDB connection
console.log(chalk.cyan("2. Checking MongoDB connection..."));
const mongoose = require("mongoose");
require("dotenv").config();

mongoose
  .connect(process.env.MONGODB_URI)
  .then(() => {
    console.log(chalk.green("   ✅ MongoDB connection successful\n"));

    // Test 3: Check environment variables
    console.log(chalk.cyan("3. Checking environment variables..."));
    const requiredVars = ["PORT", "MONGODB_URI"];
    let allPresent = true;

    requiredVars.forEach((varName) => {
      if (process.env[varName]) {
        console.log(chalk.green(`   ✅ ${varName}: ${process.env[varName]}`));
      } else {
        console.log(chalk.red(`   ❌ ${varName}: Not set`));
        allPresent = false;
      }
    });

    console.log("\n" + chalk.green("=".repeat(50)));
    if (allPresent) {
      console.log(chalk.green.bold("✅ All tests passed! You're ready to go!"));
    } else {
      console.log(
        chalk.yellow.bold("⚠️  Some tests failed. Check configuration."),
      );
    }
    console.log(chalk.green("=".repeat(50) + "\n"));

    mongoose.connection.close();
    process.exit(0);
  })
  .catch((err) => {
    console.log(chalk.red("   ❌ MongoDB connection failed"));
    console.log(chalk.red(`   Error: ${err.message}\n`));
    console.log(chalk.yellow("   Make sure MongoDB is running:"));
    console.log(chalk.gray("   - Local: sudo systemctl start mongodb"));
    console.log(
      chalk.gray("   - Docker: docker run -d -p 27017:27017 mongo\n"),
    );
    process.exit(1);
  });
