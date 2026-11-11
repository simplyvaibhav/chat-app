const router = require("express").Router();
const protect = require("../middlewares/auth.middleware.js");
const {getMessages}= require("../controllers/message.controller.js");

router.get("/:conversationId",protect,getMessages);

module.exports= router;

