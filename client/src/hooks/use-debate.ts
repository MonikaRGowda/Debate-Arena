import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { z } from "zod";

// Helper for logging and safely parsing Zod schemas
function parseWithLogging<T>(schema: z.ZodSchema<T>, data: unknown, label: string): T {
  const result = schema.safeParse(data);
  if (!result.success) {
    console.error(`[Zod] ${label} validation failed:`, result.error.format());
    throw result.error;
  }
  return result.data;
}

// === ROOMS ===

export function useCreateRoom() {
  return useMutation({
    mutationFn: async (topic: string) => {
      const res = await fetch(api.rooms.create.path, {
        method: api.rooms.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic }),
        credentials: "include",
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to create room");
      return parseWithLogging(api.rooms.create.responses[201], data, "rooms.create");
    },
  });
}

export function useRoom(code: string) {
  const url = buildUrl(api.rooms.get.path, { code });
  return useQuery({
    queryKey: [url],
    queryFn: async () => {
      const res = await fetch(url, { credentials: "include" });
      if (res.status === 404) throw new Error("Room not found");
      if (!res.ok) throw new Error("Failed to fetch room");
      const data = await res.json();
      return parseWithLogging(api.rooms.get.responses[200], data, "rooms.get");
    },
    retry: false,
  });
}

// === PARTICIPANTS ===

export function useJoinRoom(code: string) {
  const queryClient = useQueryClient();
  const url = buildUrl(api.participants.join.path, { code });
  
  return useMutation({
    mutationFn: async ({ name, side }: { name: string; side: 'for' | 'against' | 'audience' }) => {
      const res = await fetch(url, {
        method: api.participants.join.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, side }),
        credentials: "include",
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to join room");
      return parseWithLogging(api.participants.join.responses[201], data, "participants.join");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [buildUrl(api.participants.list.path, { code })] });
    }
  });
}

export function useParticipants(code: string) {
  const url = buildUrl(api.participants.list.path, { code });
  return useQuery({
    queryKey: [url],
    queryFn: async () => {
      const res = await fetch(url, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch participants");
      const data = await res.json();
      return parseWithLogging(api.participants.list.responses[200], data, "participants.list");
    },
    enabled: !!code,
  });
}

// === MESSAGES ===

export function useMessages(code: string) {
  const url = buildUrl(api.messages.list.path, { code });
  return useQuery({
    queryKey: [url],
    queryFn: async () => {
      const res = await fetch(url, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch messages");
      const data = await res.json();
      // Date coercion might be needed if API returns strings
      const coercedSchema = z.array(api.messages.list.responses[200].element.extend({
        createdAt: z.coerce.date().nullable().optional()
      }));
      return parseWithLogging(coercedSchema, data, "messages.list");
    },
    enabled: !!code,
    refetchInterval: 5000, // Fallback polling just in case WS misses
  });
}

export function useSendMessage(code: string) {
  const queryClient = useQueryClient();
  const url = buildUrl(api.messages.create.path, { code });
  
  return useMutation({
    mutationFn: async ({ participantId, content }: { participantId: number, content: string }) => {
      const res = await fetch(url, {
        method: api.messages.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ participantId, content }),
        credentials: "include",
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to send message");
      return data; // Not strictly parsing response to avoid coercion issues on insert return
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [buildUrl(api.messages.list.path, { code })] });
    }
  });
}

// === VOTES ===

export function useVotes(code: string) {
  const url = buildUrl(api.votes.results.path, { code });
  return useQuery({
    queryKey: [url],
    queryFn: async () => {
      const res = await fetch(url, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch votes");
      const data = await res.json();
      return parseWithLogging(api.votes.results.responses[200], data, "votes.results");
    },
    enabled: !!code,
    refetchInterval: 10000,
  });
}

export function useSubmitVote(code: string) {
  const queryClient = useQueryClient();
  const url = buildUrl(api.votes.submit.path, { code });
  
  return useMutation({
    mutationFn: async ({ participantId, vote }: { participantId: number, vote: 'for' | 'against' }) => {
      const res = await fetch(url, {
        method: api.votes.submit.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ participantId, vote }),
        credentials: "include",
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to submit vote");
      return parseWithLogging(api.votes.submit.responses[200], data, "votes.submit");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [buildUrl(api.votes.results.path, { code })] });
    }
  });
}
