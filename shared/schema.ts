import { pgTable, text, serial, integer, timestamp } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// === TABLE DEFINITIONS ===
export const rooms = pgTable("rooms", {
  id: serial("id").primaryKey(),
  code: text("code").notNull().unique(), // e.g. "ABCDEF"
  topic: text("topic").notNull(),
  status: text("status").notNull().default("waiting"), // waiting, active, finished
  createdAt: timestamp("created_at").defaultNow(),
});

export const participants = pgTable("participants", {
  id: serial("id").primaryKey(),
  roomId: integer("room_id").notNull(),
  name: text("name").notNull(),
  side: text("side").notNull(), // "for", "against", "audience"
  joinedAt: timestamp("joined_at").defaultNow(),
});

export const messages = pgTable("messages", {
  id: serial("id").primaryKey(),
  roomId: integer("room_id").notNull(),
  participantId: integer("participant_id").notNull(),
  content: text("content").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const votes = pgTable("votes", {
  id: serial("id").primaryKey(),
  roomId: integer("room_id").notNull(),
  participantId: integer("participant_id").notNull(),
  vote: text("vote").notNull(), // "for", "against"
});

// === RELATIONS ===
export const roomsRelations = relations(rooms, ({ many }) => ({
  participants: many(participants),
  messages: many(messages),
  votes: many(votes),
}));

// === BASE SCHEMAS ===
export const insertRoomSchema = createInsertSchema(rooms).omit({ id: true, createdAt: true });
export const insertParticipantSchema = createInsertSchema(participants).omit({ id: true, joinedAt: true });
export const insertMessageSchema = createInsertSchema(messages).omit({ id: true, createdAt: true });
export const insertVoteSchema = createInsertSchema(votes).omit({ id: true });

// === EXPLICIT API CONTRACT TYPES ===
export type Room = typeof rooms.$inferSelect;
export type Participant = typeof participants.$inferSelect;
export type Message = typeof messages.$inferSelect;
export type Vote = typeof votes.$inferSelect;

export type CreateRoomRequest = { topic: string };
export type JoinRoomRequest = { name: string, side: string };
export type CreateMessageRequest = { participantId: number, content: string };
export type SubmitVoteRequest = { participantId: number, vote: string };

// WebSocket message types
export const WS_EVENTS = {
  USER_JOINED: 'user_joined',
  MESSAGE_RECEIVED: 'message_received',
  VOTE_UPDATED: 'vote_updated',
  ROOM_STATE_UPDATED: 'room_state_updated',
} as const;

export interface WsMessage<T = unknown> {
  type: keyof typeof WS_EVENTS;
  payload: T;
}
