const router = require("express").Router();
const protect = require("../middlewares/auth.middleware.js");

const {
  createOrGetConversation,
  getConversations,
} = require("../controllers/conversation.controller.js");

router.post("/", protect, createOrGetConversation);
router.get("/", protect, getConversations);

module.exports = router;