import { z } from 'zod';
import { rooms, participants, messages } from './schema';

export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  internal: z.object({
    message: z.string(),
  }),
};

export const api = {
  rooms: {
    create: {
      method: 'POST' as const,
      path: '/api/rooms' as const,
      input: z.object({ topic: z.string() }),
      responses: {
        201: z.custom<typeof rooms.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
    get: {
      method: 'GET' as const,
      path: '/api/rooms/:code' as const,
      responses: {
        200: z.custom<typeof rooms.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
  },
  participants: {
    join: {
      method: 'POST' as const,
      path: '/api/rooms/:code/join' as const,
      input: z.object({ name: z.string(), side: z.enum(['for', 'against', 'audience']) }),
      responses: {
        201: z.custom<typeof participants.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
    list: {
      method: 'GET' as const,
      path: '/api/rooms/:code/participants' as const,
      responses: {
        200: z.array(z.custom<typeof participants.$inferSelect>()),
      },
    },
  },
  messages: {
    list: {
      method: 'GET' as const,
      path: '/api/rooms/:code/messages' as const,
      responses: {
        200: z.array(z.custom<typeof messages.$inferSelect>()),
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/rooms/:code/messages' as const,
      input: z.object({ participantId: z.number(), content: z.string() }),
      responses: {
        201: z.custom<typeof messages.$inferSelect>(),
      },
    },
  },
  votes: {
    submit: {
      method: 'POST' as const,
      path: '/api/rooms/:code/vote' as const,
      input: z.object({ participantId: z.number(), vote: z.enum(['for', 'against']) }),
      responses: {
        200: z.object({ success: z.boolean() }),
      },
    },
    results: {
      method: 'GET' as const,
      path: '/api/rooms/:code/votes' as const,
      responses: {
        200: z.object({ for: z.number(), against: z.number() }),
      },
    },
  },
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}
