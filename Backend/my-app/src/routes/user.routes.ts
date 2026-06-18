
import { getLoginProfile, getUser, getUsers } from "../controller/user.controller";
import { getMessages, sendMessage , deleteMessage ,updateMessage ,markMessagesAsRead, getChatList} from "../controller/message.controller";
import { Router } from "express";
import { verifyToken } from "../middleware/auth";


const router = Router();

router.get("/all-users", getUsers);

router.post( "/send-message", sendMessage);

router.get( "/messages/:senderId/:receiverId", getMessages );

router.get("/users/:id", getUser);

router.get("/login-profile", verifyToken, getLoginProfile); 

router.delete("/message/:messageId" ,verifyToken , deleteMessage);

router.put("/message/:messageId" ,verifyToken , updateMessage);

router.patch("/mark-messages-as-read" ,verifyToken ,markMessagesAsRead)

router.get("/chat-list/:userId", getChatList );


export default router;