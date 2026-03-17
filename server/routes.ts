import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { WS_EVENTS } from "@shared/schema";
import { z } from "zod";
import { Server as SocketIOServer } from "socket.io";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  // Set up Socket.IO
  const io = new SocketIOServer(httpServer, {
    path: "/api/socket",
    cors: { origin: "*" },
    transports: ["websocket", "polling"],
  });

  io.on("connection", (socket) => {
    socket.on("join_room", (roomCode: string) => {
      socket.join(roomCode);
    });
  });

  app.post(api.rooms.create.path, async (req, res) => {
    try {
      const input = api.rooms.create.input.parse(req.body);
      const room = await storage.createRoom(input);
      res.status(201).json(room);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message, field: err.errors[0].path.join('.') });
      }
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.get(api.rooms.get.path, async (req, res) => {
    const room = await storage.getRoomByCode(req.params.code);
    if (!room) {
      return res.status(404).json({ message: 'Room not found' });
    }
    res.json(room);
  });

  app.post(api.participants.join.path, async (req, res) => {
    try {
      const room = await storage.getRoomByCode(req.params.code);
      if (!room) return res.status(404).json({ message: 'Room not found' });

      const input = api.participants.join.input.parse(req.body);
      const participant = await storage.joinRoom(room.id, input);
      
      io.to(room.code).emit(WS_EVENTS.USER_JOINED, participant);
      
      res.status(201).json(participant);
    } catch (err) {
      if (err instanceof z.ZodError) return res.status(400).json({ message: err.errors[0].message });
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.get(api.participants.list.path, async (req, res) => {
    const room = await storage.getRoomByCode(req.params.code);
    if (!room) return res.status(404).json({ message: 'Room not found' });
    
    const participants = await storage.getParticipants(room.id);
    res.json(participants);
  });

  app.post(api.messages.create.path, async (req, res) => {
    try {
      const room = await storage.getRoomByCode(req.params.code);
      if (!room) return res.status(404).json({ message: 'Room not found' });

      const input = api.messages.create.input.parse(req.body);
      const message = await storage.createMessage(room.id, input);
      
      io.to(room.code).emit(WS_EVENTS.MESSAGE_RECEIVED, message);
      
      res.status(201).json(message);
    } catch (err) {
      if (err instanceof z.ZodError) return res.status(400).json({ message: err.errors[0].message });
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.get(api.messages.list.path, async (req, res) => {
    const room = await storage.getRoomByCode(req.params.code);
    if (!room) return res.status(404).json({ message: 'Room not found' });
    
    const messages = await storage.getMessages(room.id);
    res.json(messages);
  });

  app.post(api.votes.submit.path, async (req, res) => {
    try {
      const room = await storage.getRoomByCode(req.params.code);
      if (!room) return res.status(404).json({ message: 'Room not found' });

      const input = api.votes.submit.input.parse(req.body);
      await storage.submitVote(room.id, input);
      
      const votes = await storage.getVotes(room.id);
      io.to(room.code).emit(WS_EVENTS.VOTE_UPDATED, votes);
      
      res.status(200).json({ success: true });
    } catch (err) {
      if (err instanceof z.ZodError) return res.status(400).json({ message: err.errors[0].message });
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.get(api.votes.results.path, async (req, res) => {
    const room = await storage.getRoomByCode(req.params.code);
    if (!room) return res.status(404).json({ message: 'Room not found' });
    
    const votes = await storage.getVotes(room.id);
    res.json(votes);
  });

  return httpServer;
}
