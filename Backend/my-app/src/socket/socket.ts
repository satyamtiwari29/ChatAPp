import { Server, Socket } from "socket.io";
import Message from "../models/messageModel";

const onlineUsers = new Map<string, string>();

const socketSetup = (io: Server) => {

    io.on("connection", (socket: Socket) => {

        console.log("User Connected:", socket.id);

        /*
        =========================
        USER SETUP
        =========================
        */

        socket.on("setup", (userId: string) => {

            onlineUsers.set(userId, socket.id);

            console.log("Online Users:", onlineUsers);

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

                /*
                SAVE MESSAGE
                */

                const newMessage = await Message.create({
                    senderId,
                    receiverId,
                    message,
                });

                /*
                RECEIVER SOCKET
                */

                const receiverSocketId =
                    onlineUsers.get(receiverId);

                /*
                SEND TO RECEIVER
                */

                if (receiverSocketId) {

                    io.to(receiverSocketId).emit(
                        "receive_message",
                        newMessage
                    );
                }

                /*
                SEND BACK TO SENDER
                */

                socket.emit(
                    "message_sent",
                    newMessage
                );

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

        socket.on("stop_typing", (receiverId: string) => {

            const receiverSocketId =
                onlineUsers.get(receiverId);

            if (receiverSocketId) {

                io.to(receiverSocketId).emit(
                    "stop_typing",
                    false
                );
            }
        });

        /*
        =========================
        DISCONNECT
        =========================
        */

        socket.on("disconnect", () => {

            console.log("User Disconnected");

            for (const [key, value] of onlineUsers.entries()) {

                if (value === socket.id) {

                    onlineUsers.delete(key);
                }
            }

            io.emit(
                "get_online_users",
                Array.from(onlineUsers.keys())
            );
        });
    });
};

export default socketSetup;