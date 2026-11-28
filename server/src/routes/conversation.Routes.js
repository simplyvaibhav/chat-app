const router = require("express").Router();
const protect = require("../middlewares/auth.middleware.js");
const {
  createOrGetConversation,
  getConversations,
  deleteConversationForMe,
} = require("../controllers/conversation.controller.js");

router.post("/", protect, createOrGetConversation);
router.get("/", protect, getConversations);
router.delete("/:id", protect, deleteConversationForMe);

module.exports = router;