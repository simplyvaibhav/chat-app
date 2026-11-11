require("dotenv").config();
const express = require("express");
const cors = require("cors");                     
const connectDB = require("./config/db.js");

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

const PORT = process.env.PORT || 3000;

const start = async () => {
  await connectDB();
  app.listen(PORT, (err) => {
    if (err) {
      console.error("Failed to start:", err.message);
      process.exit(1);
    }
    console.log(`server is running on port ${PORT}`);
  });
};

start();