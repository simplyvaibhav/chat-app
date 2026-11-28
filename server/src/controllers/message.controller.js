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

    // "before" is for loading older pages; "clearedAt" hides what this user deleted
    const range = {};
    if (req.query.before) range.$lt = new Date(req.query.before);
    const clearedAt = conversation.clearedAt?.get(String(req.user._id));
    if (clearedAt) range.$gt = clearedAt;
    if (Object.keys(range).length) filter.createdAt = range;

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

// DELETE /api/messages/:id  (sender only, removes the message for everyone)
exports.deleteMessage = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: "Invalid message id" });
    }

    const message = await Message.findById(id);
    if (!message) {
      return res.status(404).json({ message: "Message not found" });
    }

    if (String(message.sender) !== String(req.user._id)) {
      return res
        .status(403)
        .json({ message: "You can delete only your own messages" });
    }

    await message.deleteOne();

    // if it was the last message, point lastMessage at the previous one
    const conversation = await Conversation.findById(message.conversationId);
    if (conversation && String(conversation.lastMessage) === String(message._id)) {
      const prev = await Message.findOne({
        conversationId: conversation._id,
      }).sort({ createdAt: -1 });
      conversation.lastMessage = prev ? prev._id : undefined;
      await conversation.save();
    }

    // tell both users' open screens so the message disappears live
    const io = req.app.get("io");
    const payload = {
      messageId: id,
      conversationId: String(message.conversationId),
    };
    io.to(String(message.receiver)).emit("message_deleted", payload);
    io.to(String(message.sender)).emit("message_deleted", payload);

    res.json({ ok: true });
  } catch (err) {
    console.error("Delete message error:", err);
    res.status(500).json({ message: err.message });
  }
};