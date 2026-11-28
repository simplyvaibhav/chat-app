const mongoose = require("mongoose");
const Conversation = require("../models/conversation.model.js");
const User = require("../models/user.model.js");
require("../models/message.model.js"); // registers Message so populate("lastMessage") works

const USER_FIELDS = "name email avatar isOnline lastseen";

// POST /api/conversations   body: { "userId": "<other user's _id>" }
exports.createOrGetConversation = async (req, res) => {
  try {
    const { userId } = req.body;
    const me = req.user._id;

    if (!userId || !mongoose.isValidObjectId(userId)) {
      return res.status(400).json({ message: "A valid userId is required" });
    }
    if (String(userId) === String(me)) {
      return res.status(400).json({ message: "You cannot chat with yourself" });
    }

    const other = await User.findById(userId);
    if (!other) {
      return res.status(404).json({ message: "User not found" });
    }

    let conversation = await Conversation.findOne({
      participants: { $all: [me, userId], $size: 2 },
    });

    let created = false;
    if (!conversation) {
      conversation = await Conversation.create({ participants: [me, userId] });
      created = true;
    }

    await conversation.populate([
      { path: "participants", select: USER_FIELDS },
      { path: "lastMessage" },
    ]);

    res.status(created ? 201 : 200).json({ conversation });
  } catch (err) {
    console.error("Conversation error:", err);
    res.status(500).json({ message: err.message });
  }
};

// GET /api/conversations
exports.getConversations = async (req, res) => {
  try {
    const conversations = await Conversation.find({ participants: req.user._id })
      .sort({ updatedAt: -1 })
      .populate("participants", USER_FIELDS)
      .populate("lastMessage");

    res.json({ conversations });
  } catch (err) {
    console.error("Conversations list error:", err);
    res.status(500).json({ message: err.message });
  }
};
// DELETE /api/conversations/:id  (clears the chat for the current user only)
exports.deleteConversationForMe = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: "Invalid conversation id" });
    }

    const conversation = await Conversation.findById(id);
    if (!conversation) {
      return res.status(404).json({ message: "Conversation not found" });
    }

    const isMember = conversation.participants.some(
      (p) => String(p) === String(req.user._id)
    );
    if (!isMember) return res.status(403).json({ message: "Not allowed" });

    await Conversation.updateOne(
      { _id: id },
      { $set: { [`clearedAt.${req.user._id}`]: new Date() } }
    );

    res.json({ ok: true });
  } catch (err) {
    console.error("Delete conversation error:", err);
    res.status(500).json({ message: err.message });
  }
};