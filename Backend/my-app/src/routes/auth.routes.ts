import { Router } from "express";
import { register, login } from "../controller/auth.controller";
import { getLoginProfile, getUser, getUsers } from "../controller/user.controller";
import { getMessages, sendMessage } from "../controller/message.controller";

const router = Router();

router.post("/register", register);
router.post("/login", login);


export default router;
