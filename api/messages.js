import { connectDB } from "./db";
import Message from "./models/Message";

export default async function handler(req, res) {
  await connectDB();

  if (req.method === "POST") {
    const msg = await Message.create(req.body);
    return res.status(201).json(msg);
  }

  if (req.method === "GET") {
    const messages = await Message.find().sort({ createdAt: -1 });
    return res.status(200).json(messages);
  }

  res.status(405).end();
}
