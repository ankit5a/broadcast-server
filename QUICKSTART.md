# 🚀 Quick Start Guide

Get your broadcast server up and running in 5 minutes!

## Step 1: Install Dependencies

```bash
npm install
```

## Step 2: Setup MongoDB

Choose one option:

**Option A: Local MongoDB**

```bash
# Ubuntu/Debian
sudo apt-get install mongodb
sudo systemctl start mongodb
```

**Option B: Docker**

```bash
docker run -d -p 27017:27017 --name mongodb mongo:latest
```

**Option C: MongoDB Atlas (Cloud)**

- Go to https://www.mongodb.com/atlas
- Create free cluster
- Get connection string
- Update `.env` file

## Step 3: Configure Environment

```bash
# Copy environment template
cp .env.example .env

# Edit if needed (optional)
nano .env
```

## Step 4: Test Your Setup

```bash
node test-setup.js
```

## Step 5: Install CLI (Optional)

```bash
npm link
```

Now you can use `broadcast-server` command globally!

## Step 6: Start the Server

```bash
broadcast-server start
```

Or without CLI:

```bash
npm start
```

## Step 7: Connect Clients

Open new terminal windows and run:

```bash
# Terminal 2
broadcast-server connect

# Terminal 3
broadcast-server connect

# Terminal 4
broadcast-server connect
```

## 🎉 You're Ready!

- Type messages and press Enter to broadcast
- All connected clients will receive your messages
- Press Ctrl+C to disconnect

## 📚 Next Steps

- Read full [README.md](README.md) for advanced features
- Check [API endpoints](#) for programmatic access
- Customize configuration in `.env`

## 🆘 Having Issues?

Run diagnostics:

```bash
broadcast-server status
```

Check logs and troubleshooting section in README.md

---

**Need Help?** Check the README.md for detailed documentation!
