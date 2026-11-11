require("dotenv").config();
const mongoose = require("mongoose");

const uri = process.env.MONGO_URI || "";
const m = uri.match(/^mongodb(?:\+srv)?:\/\/([^:]+):([^@]*)@([^/]+)\/([^?]*)/);

if (!m) {
  console.log("URI format problem. Length:", uri.length, "| starts with:", uri.slice(0, 14));
  process.exit(1);
}

const [, user, pass, host, db] = m;
console.log("user:", user);
console.log("password length:", pass.length);
console.log("password has symbols (not just letters/numbers):", /[^A-Za-z0-9]/.test(pass));
console.log("host has @ (unencoded @ in password):", host.includes("@"));
console.log("host:", host.includes("@") ? "(hidden)" : host);
console.log("database:", db || "(none)");
console.log("has < > space or quote:", /[<>\s"']/.test(uri));

mongoose
  .connect(uri, { serverSelectionTimeoutMS: 10000 })
  .then(() => { console.log("CONNECTED OK"); process.exit(0); })
  .catch((e) => { console.log("FAILED:", e.message); process.exit(1); });