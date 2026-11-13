const { io } = require("socket.io-client");

const [, , tokenA, tokenB, conversationId, receiverId] = process.argv;
const url = "http://localhost:3000";

const a = io(url, { auth: { token: tokenA } });
const b = io(url, { auth: { token: tokenB } });

a.on("connect_error", (e) => console.log("A connect error:", e.message));
b.on("connect_error", (e) => console.log("B connect error:", e.message));

b.on("typing", (d) => console.log("B sees: typing from", d.from));
b.on("stop_typing", (d) => console.log("B sees: stop_typing"));
b.on("new_message", (m) => console.log("B received message:", m.text));

setTimeout(() => {
  a.emit("typing", { to: receiverId, conversationId });

  setTimeout(() => {
    a.emit("send_message", { conversationId, text: "Hello from A" }, (res) => {
      console.log("A ack:", res.ok, res.message?._id || res.message);
      a.emit("stop_typing", { to: receiverId, conversationId });
      setTimeout(() => process.exit(0), 500);
    });
  }, 800);
}, 1000);