import app from "./app";
import mongoose from "mongoose";
import dotenv from "dotenv";
import http from "http";
import { Server } from "socket.io";
import User from "./models/userModel";

dotenv.config();

/*
=========================
PORT
=========================
*/

const PORT = process.env.PORT || 5000;

/*
=========================
CREATE HTTP SERVER
=========================
*/

const server = http.createServer(app);

/*
=========================
SOCKET SERVER
=========================
*/

export const io = new Server(server, {
  cors: {
    origin: [ "http://localhost:3000", "http://192.168.1.36:3000" ],
    credentials: true,
  },
});

/*
=========================
ONLINE USERS
=========================
*/

const onlineUsers = new Map<string, string>();

/*
=========================
SOCKET CONNECTION
=========================
*/

io.on("connection", (socket) => {
  console.log("User Connected:", socket.id);

  /*
  =========================
  USER SETUP
  =========================
  */

  socket.on("setup", async (userId: string) => {
    if (!userId) return;
    if (onlineUsers.get(userId) === socket.id) return; // already registered

    onlineUsers.set(userId, socket.id);

    console.log("Online UsersHII:", onlineUsers);

    // persist online status
    try {
      await User.findByIdAndUpdate(userId, { isOnline: true });
    } catch (err) {
      console.log("Error updating isOnline:", err);
    }

    io.emit(
      "get_online_users",
      Array.from(onlineUsers.keys())
    );
  });

  /*
  =========================
  SEND MESSAGE
  =========================
  */

  socket.on("send_message", async (data) => {
    try {
      const {
        senderId,
        receiverId,
        message,
      } = data;

      console.log("send_message received:", data);
      console.log("onlineUsers:", onlineUsers);

      /*
      =========================
      RECEIVER SOCKET ID
      =========================
      */

      const receiverSocketId =
        onlineUsers.get(receiverId);

      console.log("receiverSocketId found:", receiverSocketId);

      /*
      =========================
      SEND TO RECEIVER
      =========================
      */

      if (receiverSocketId) {
        io.to(receiverSocketId).emit(
          "receive_message",
          {
            senderId,
            receiverId,
            message,
            createdAt: new Date(),
          }
        );
      }

      /*
      =========================
      SEND BACK TO SENDER
      =========================
      */

      socket.emit("message_sent", {
        senderId,
        receiverId,
        message,
        createdAt: new Date(),
      });

    } catch (error) {
      console.log(error);

      socket.emit("message_error", {
        message: "Message sending failed",
      });
    }
  });

  /*
  =========================
  TYPING
  =========================
  */

  socket.on("typing", (receiverId: string) => {
    const receiverSocketId =
      onlineUsers.get(receiverId);

    if (receiverSocketId) {
      io.to(receiverSocketId).emit(
        "typing",
        true
      );
    }
  });

  /*
  =========================
  STOP TYPING
  =========================
  */

  socket.on(
    "stop_typing",
    (receiverId: string) => {

      const receiverSocketId =
        onlineUsers.get(receiverId);

      if (receiverSocketId) {
        io.to(receiverSocketId).emit(
          "stop_typing",
          false
        );
      }
    }
  );

  /*
  =========================
  DISCONNECT
  =========================
  */

  socket.on("disconnect", async () => {
    console.log("User Disconnected");

    let disconnectedUserId: string | null = null;

    for (const [key, value] of onlineUsers.entries()) {
      if (value === socket.id) {
        onlineUsers.delete(key);
        disconnectedUserId = key;
      }
    }

    if (disconnectedUserId) {
      try {
        await User.findByIdAndUpdate(disconnectedUserId, {
          isOnline: false,
          lastSeen: new Date(),
        });
      } catch (err) {
        console.log("Error updating offline status:", err);
      }
    }

    io.emit(
      "get_online_users",
      Array.from(onlineUsers.keys())
    );
  });
});

/*
=========================
MONGODB CONNECTION
=========================
*/

mongoose
  .connect(process.env.MONGO_URI as string)
  .then(() => {
    console.log("MongoDB connected");

    server.listen(PORT, () => {
      console.log(
        `Server running on port ${PORT}`
      );
    });
  })
  .catch((err) => {
    console.log("Mongo Error:", err);
  });