import Chat from "../models/Chat.js";
import { groq } from "../config/groq.js";

export const streamChat = async (req, res) => {
  const { message, model, conversationId } = req.body;

  let chat;

  if (conversationId) {
    chat = await Chat.findById(conversationId);
  } else {
    chat = await Chat.create({
      title: message.slice(0, 30),
      messages: [],
    });
  }

  chat.messages.push({ role: "user", text: message });
  await chat.save();

  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");

  let fullAIResponse = "";

  const stream = await groq.chat.completions.create({
    model,
    stream: true,
    messages: chat.messages.map((m) => ({
      role: m.role,
      content: m.text,
    })),
  });

  for await (const chunk of stream) {
    const token = chunk.choices[0]?.delta?.content;
    if (token) {
      fullAIResponse += token;
      res.write(`data: ${token}\n\n`);
    }
  }

  chat.messages.push({ role: "ai", text: fullAIResponse });
  await chat.save();

  res.write(`data: [END:${chat._id}]\n\n`);
  res.end();
};

export const getChats = async (req, res) => {
  const chats = await Chat.find().sort({ updatedAt: -1 });
  res.json(chats);
};

export const getChatById = async (req, res) => {
  const chat = await Chat.findById(req.params.id);
  res.json(chat);
};
