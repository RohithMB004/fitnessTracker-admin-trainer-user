const { Message } = require("../models");

module.exports = {
  // Get messages for a user (either sent or received)
  async getMessages(req, res) {
    try {
      const messages = await Message.find({
        $or: [{ sender: req.user._id }, { receiver: req.user._id }]
      })
      .populate("sender", "username email")
      .populate("receiver", "username email")
      .sort({ timestamp: 1 });
      res.json(messages);
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  },

  // Send a message
  async sendMessage(req, res) {
    try {
      const { receiverId, text } = req.body;
      const message = await Message.create({
        sender: req.user._id,
        receiver: receiverId,
        text
      });
      res.json(message);
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  }
};
