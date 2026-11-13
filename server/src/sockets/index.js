const { Server } = require("socket.io");
const jwt = require("jsonwebtoken");
const User = require("../models/user.model.js");
const registerChatHandlers = require("./chat.socket.js");

// userId -> Set of socket ids (one user can have several tabs/devices)
const onlineUsers = new Map();

const initSocket = (httpServer, clientUrl) => {
  const io = new Server(httpServer, { cors: { origin: clientUrl } });

  // Runs once per connection, before "connection" fires
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth?.token;
      if (!token) return next(new Error("Not logged in"));

      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(decoded.id).select("name email avatar");
      if (!user) return next(new Error("User not found"));

      socket.user = user;
      next();
    } catch (err) {
      console.log("Socket auth error:", err.message);
      next(new Error("Invalid or expired token"));
    }
  });

  io.on("connection", async (socket) => {
    const userId = String(socket.user._id);
    socket.join(userId); // private room, works across multiple devices
    console.log("socket connected:", socket.user.name);

    const sockets = onlineUsers.get(userId) || new Set();
    sockets.add(socket.id);
    onlineUsers.set(userId, sockets);

    if (sockets.size === 1) {
      await User.findByIdAndUpdate(userId, { isOnline: true });
      socket.broadcast.except(userId).emit("user_online", { userId });
    }

    registerChatHandlers(io, socket);

    socket.on("disconnect", async () => {
      const set = onlineUsers.get(userId);
      if (!set) return;
      set.delete(socket.id);

      if (set.size === 0) {
        onlineUsers.delete(userId);
        const lastseen = new Date();
        await User.findByIdAndUpdate(userId, { isOnline: false, lastseen });
        socket.broadcast.emit("user_offline", { userId, lastseen });
      }
    });
  });

  return io;
};

module.exports = { initSocket };