const router = require("express").Router();
const protect = require("../middlewares/auth.middleware.js");
const { getMessages, deleteMessage } = require("../controllers/message.controller.js");

router.get("/:conversationId", protect, getMessages);
router.delete("/:id", protect, deleteMessage);

module.exports = router;