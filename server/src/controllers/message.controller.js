const mongoose = require("mongoose");
const Conversation = require("../models/conversation.model.js");
const Message = require("../models/message.model.js");

// GET /api/messages/:conversationId?limit=30&before=<ISO date>
exports.getMessages = async (req, res) => {
  try {
    const { conversationId } = req.params;

    if (!mongoose.isValidObjectId(conversationId)) {
      return res.status(400).json({ message: "Invalid conversation id" });
    }

    const conversation = await Conversation.findById(conversationId);
    if (!conversation) {
      return res.status(404).json({ message: "Conversation not found" });
    }

    const isMember = conversation.participants.some(
      (p) => String(p) === String(req.user._id)
    );
    if (!isMember) {
      return res.status(403).json({ message: "Not allowed" });
    }

    const limit = Math.min(parseInt(req.query.limit) || 30, 100);
    const filter = { conversationId };
    if (req.query.before) {
      filter.createdAt = { $lt: new Date(req.query.before) };
    }

    const messages = await Message.find(filter)
      .sort({ createdAt: -1 })
      .limit(limit);

    res.json({
      messages,
      hasMore: messages.length === limit,
    });
  } catch (err) {
    console.error("Get messages error:", err);
    res.status(500).json({ message: err.message });
  }
};