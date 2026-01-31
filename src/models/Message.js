const mongoose = require("mongoose");

const messageSchema = new mongoose.Schema({
  username: {
    type: String,
    required: true,
    trim: true,
  },
  content: {
    type: String,
    required: true,
    trim: true,
  },
  timestamp: {
    type: Date,
    default: Date.now,
  },
  socketId: {
    type: String,
    required: true,
  },
});

// Index for faster queries
messageSchema.index({ timestamp: -1 });

const Message = mongoose.model("Message", messageSchema);

module.exports = Message;
