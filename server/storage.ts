import { db } from "./db";
import {
  rooms, participants, messages, votes,
  type Room, type Participant, type Message, type Vote,
  type CreateRoomRequest, type JoinRoomRequest, type CreateMessageRequest, type SubmitVoteRequest
} from "@shared/schema";
import { eq, and } from "drizzle-orm";
import { randomBytes } from "crypto";

export interface IStorage {
  createRoom(req: CreateRoomRequest): Promise<Room>;
  getRoomByCode(code: string): Promise<Room | undefined>;
  joinRoom(roomId: number, req: JoinRoomRequest): Promise<Participant>;
  getParticipants(roomId: number): Promise<Participant[]>;
  getMessages(roomId: number): Promise<Message[]>;
  createMessage(roomId: number, req: CreateMessageRequest): Promise<Message>;
  submitVote(roomId: number, req: SubmitVoteRequest): Promise<void>;
  getVotes(roomId: number): Promise<{ for: number, against: number }>;
}

export class DatabaseStorage implements IStorage {
  async createRoom(req: CreateRoomRequest): Promise<Room> {
    const code = randomBytes(3).toString("hex").toUpperCase(); // 6 char code
    const [room] = await db.insert(rooms).values({
      topic: req.topic,
      code,
      status: "waiting",
    }).returning();
    return room;
  }

  async getRoomByCode(code: string): Promise<Room | undefined> {
    const [room] = await db.select().from(rooms).where(eq(rooms.code, code));
    return room;
  }

  async joinRoom(roomId: number, req: JoinRoomRequest): Promise<Participant> {
    const [participant] = await db.insert(participants).values({
      roomId,
      name: req.name,
      side: req.side,
    }).returning();
    return participant;
  }

  async getParticipants(roomId: number): Promise<Participant[]> {
    return await db.select().from(participants).where(eq(participants.roomId, roomId));
  }

  async getMessages(roomId: number): Promise<Message[]> {
    return await db.select().from(messages).where(eq(messages.roomId, roomId));
  }

  async createMessage(roomId: number, req: CreateMessageRequest): Promise<Message> {
    const [msg] = await db.insert(messages).values({
      roomId,
      participantId: req.participantId,
      content: req.content,
    }).returning();
    return msg;
  }

  async submitVote(roomId: number, req: SubmitVoteRequest): Promise<void> {
    // Check if participant already voted
    const existing = await db.select().from(votes).where(and(
      eq(votes.roomId, roomId),
      eq(votes.participantId, req.participantId)
    ));
    
    if (existing.length > 0) {
      // Update vote
      await db.update(votes).set({ vote: req.vote }).where(and(
        eq(votes.roomId, roomId),
        eq(votes.participantId, req.participantId)
      ));
    } else {
      // Insert new vote
      await db.insert(votes).values({
        roomId,
        participantId: req.participantId,
        vote: req.vote,
      });
    }
  }

  async getVotes(roomId: number): Promise<{ for: number, against: number }> {
    const allVotes = await db.select().from(votes).where(eq(votes.roomId, roomId));
    let forCount = 0;
    let againstCount = 0;
    for (const v of allVotes) {
      if (v.vote === 'for') forCount++;
      if (v.vote === 'against') againstCount++;
    }
    return { for: forCount, against: againstCount };
  }
}

export const storage = new DatabaseStorage();
