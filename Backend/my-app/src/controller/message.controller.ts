// controllers/messageController.ts

import { Request, Response } from "express";
import Message from "../models/messageModel";
import User from "../models/userModel";

export const sendMessage = async (
  req: Request,
  res: Response
) => {
  try {
    const {
      senderId,
      receiverId,
      message,
    } = req.body;

    const newMessage =
      await Message.create({
        senderId,
        receiverId,
        message,
      });

    return res.status(201).json({
      success: true,
      data: newMessage,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};


export const getMessages = async (
  req: Request,
  res: Response
) => {
  try {
    const { senderId, receiverId } =
      req.params;

    const messages =
      await Message.find({
        $or: [
          {
            senderId,
            receiverId,
          },
          {
            senderId: receiverId,
            receiverId: senderId,
          },
        ],
      })
        .populate("senderId", "name")
        .populate("receiverId", "name")
        .sort({
          createdAt: 1,
        });

    const formattedMessages =
      messages.map((msg) => ({
        _id: msg._id,
        message: msg.message,
        senderId: msg.senderId._id,
        senderName:
          msg.senderId.name,
        receiverId:
          msg.receiverId._id,
        receiverName:
          msg.receiverId.name,
        createdAt: msg.createdAt,
      }));

    return res.status(200).json({
      success: true,
      messages:
        formattedMessages,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};


export const deleteMessage = async (
  req: Request,
  res: Response
) => {
  try {
    const { messageId } = req.params;

    await Message.findByIdAndDelete(
      messageId
    );

    res.status(200).json({
      success: true,
      message: "Message deleted",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};

export const updateMessage = async (
  req: Request,
  res: Response
) => {
  try {
    const { messageId } = req.params;
    const { message } = req.body;

    const updatedMessage =
      await Message.findByIdAndUpdate(
        messageId,
        { message },
        { new: true }
      );

    res.status(200).json({
      success: true,
      data: updatedMessage,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};

export const markMessagesAsRead = async (
  req: Request,
  res: Response
) => {
  try {
    const {
      senderId,
      receiverId,
    } = req.body;

    await Message.updateMany(
      {
        senderId,
        receiverId,
        isRead: false,
      },
      {
        isRead: true,
      }
    );

    res.status(200).json({
      success: true,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
    });
  }
};



export const getChatList = async (
  req: Request,
  res: Response
) => {
  try {
    const { userId } = req.params;

    const messages = await Message.find({
      $or: [
        { senderId: userId },
        { receiverId: userId },
      ],
    })
      .sort({ createdAt: -1 })
      .lean();

    const uniqueUsers = new Map();

    for (const msg of messages) {
      const otherUserId =
        msg.senderId.toString() === userId
          ? msg.receiverId.toString()
          : msg.senderId.toString();

      if (!uniqueUsers.has(otherUserId)) {
        uniqueUsers.set(otherUserId, {
          userId: otherUserId,
          lastMessage: msg.message,
          lastMessageTime: msg.createdAt,
        });
      }
    }

    let users = [];

    // IF NO CHATS EXIST
    if (uniqueUsers.size === 0) {
      users = await User.find({
        _id: { $ne: userId },
      })
        .select(
          "_id fullName username avatar isOnline lastSeen"
        )
        .lean();

      const chatList = users.map((user) => ({
        userId: user._id,
        fullName: user.fullName,
        username: user.username,
        avatar: user.avatar,
        isOnline: user.isOnline,
        lastSeen: user.lastSeen,
        lastMessage: "",
        lastMessageTime: null,
      }));

      return res.status(200).json({
        success: true,
        chats: chatList,
      });
    }

    // EXISTING CHAT USERS
    const userIds = Array.from(
      uniqueUsers.keys()
    );

    users = await User.find({
      _id: { $in: userIds },
    })
      .select(
        "_id fullName username avatar isOnline lastSeen"
      )
      .lean();

    const chatList = users.map((user) => {
      const chatInfo = uniqueUsers.get(
        user._id.toString()
      );

      return {
        userId: user._id,
        fullName: user.fullName,
        username: user.username,
        avatar: user.avatar,
        isOnline: user.isOnline,
        lastSeen: user.lastSeen,
        lastMessage: chatInfo.lastMessage,
        lastMessageTime:
          chatInfo.lastMessageTime,
      };
    });

    chatList.sort(
      (a, b) =>
        new Date(
          b.lastMessageTime
        ).getTime() -
        new Date(
          a.lastMessageTime
        ).getTime()
    );

    return res.status(200).json({
      success: true,
      chats: chatList,
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};