import "dotenv/config";
import express from "express";
import { Server } from "socket.io";
import { createServer } from "node:http";
import mongoose from "mongoose";
import cors from "cors";
import dns from "node:dns";
import userRouters from "./routes/users.routes.js"
import { connectToSocket } from "./controllers/socketManager.js";


const app = express();
dns.setServers(["1.1.1.1", "8.8.8.8"]);


const server = createServer(app);
const io = connectToSocket(server);

const PORT = process.env.PORT || 8000;
app.use(cors());
app.use(express.json({ limit:"40kb"}));
app.use(
  express.urlencoded({
    extended: true,
    limit: "40kb",
  }),
);

app.use("/api/v1/users",userRouters)

app.get("/", (req, res) => {
  res.json({ hello: "world" });
});


const start = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_API_KEY);

    console.log("MongoDB connected");

    server.listen(PORT, () => {
      console.log(`Server listening on port ${PORT}`);
    });
  } catch (error) {
    console.error("Startup error:", error);
  }
};
start();
