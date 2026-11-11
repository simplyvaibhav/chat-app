const router = require ("express").Router();
const protect= require("../middlewares/auth.middleware.js");
const {getUsers}= require("../controllers/user.controller.js");

router.get("/",protect,getUsers);

module.exports = router;