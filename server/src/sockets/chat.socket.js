const mongoose = require("mongoose");
const Conversation = require("../models/conversation.model.js");
const Message = require("../models/message.model.js");

module.exports = (io, socket) => {
  const me = String(socket.user._id);

  // client: socket.emit("send_message", { conversationId, text }, (res) => {...})
  socket.on("send_message", async (data, ack) => {
    console.log("DEBUG send_message from", socket.user.name, data);
    const reply = typeof ack === "function" ? ack : () => {};

    try {
      const { conversationId, text } = data || {};

      if (!mongoose.isValidObjectId(conversationId)) {
        return reply({ ok: false, message: "Invalid conversation id" });
      }

      const clean = typeof text === "string" ? text.trim() : "";
      if (!clean) return reply({ ok: false, message: "Message is empty" });
      if (clean.length > 2000) {
        return reply({ ok: false, message: "Message is too long" });
      }

      const conversation = await Conversation.findById(conversationId);
      if (!conversation) {
        return reply({ ok: false, message: "Conversation not found" });
      }

      const isMember = conversation.participants.some((p) => String(p) === me);
      if (!isMember) return reply({ ok: false, message: "Not allowed" });

      const receiver = conversation.participants.find((p) => String(p) !== me);

      // 1. save first
      const message = await Message.create({
        conversationId,
        sender: me,
        receiver,
        text: clean,
      });

      conversation.lastMessage = message._id;
      await conversation.save();

      // 2. then deliver to the receiver and to the sender's other devices
      io.to(String(receiver)).emit("new_message", message);
      socket.to(me).emit("new_message", message);

      // 3. confirm to the sender
      reply({ ok: true, message });
    } catch (err) {
      console.error("send_message error:", err);
      reply({ ok: false, message: "Failed to send message" });
    }
  });

  socket.on("typing", ({ to, conversationId } = {}) => {
    console.log("DEBUG typing from", socket.user.name, "to", to);
    if (!to) return;
    io.to(String(to)).emit("typing", { from: me, conversationId });
  });

  socket.on("stop_typing", ({ to, conversationId } = {}) => {
    if (!to) return;
    io.to(String(to)).emit("stop_typing", { from: me, conversationId });
  });
};