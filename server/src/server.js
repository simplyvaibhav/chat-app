require("dotenv").config();
const http = require("http");
const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db.js");
const { initSocket } = require("./sockets");

const app = express();

const CLIENT_URL = process.env.CLIENT_URL || "http://localhost:5173";
app.use(cors({ origin: CLIENT_URL }));
app.use(express.json());

app.get("/", (req, res) => {
  res.send("server is working");
});

app.use("/api/auth", require("./routes/auth.Routes.js"));
app.use("/api/users", require("./routes/user.Routes.js"));
app.use("/api/conversations", require("./routes/conversation.Routes.js"));
app.use("/api/messages", require("./routes/message.Routes.js"));

const server = http.createServer(app);
const io = initSocket(server, CLIENT_URL);   // keep the returned io
app.set("io", io);                           // controllers read it with req.app.get("io")

const PORT = process.env.PORT || 3000;

const start = async () => {
  await connectDB();
  server.listen(PORT, () => console.log(`server is running on port ${PORT}`));
  server.on("error", (err) => {
    console.error("Failed to start:", err.message);
    process.exit(1);
  });
};

start();