import express from "express";
import {
  streamChat,
  getChats,
  getChatById,
} from "../controllers/chat.controller.js";

const router = express.Router();

router.post("/chat/stream", streamChat);
router.get("/chat", getChats);
router.get("/chat/:id", getChatById);

export default router;
