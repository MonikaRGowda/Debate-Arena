# Real-Time Debate Arena

## Overview
A real-time anonymous debate room application. No login required — users just enter a name and pick a side (FOR / AGAINST / Audience) to join debates. Rooms are created with a shareable 6-character code.

## Tech Stack
- **Frontend**: Plain HTML, CSS, vanilla JavaScript (served from `/public`)
- **Backend**: Node.js + Express + TypeScript
- **Real-time**: Socket.IO (server on `/api/socket` path)
- **Database**: PostgreSQL via Drizzle ORM

## Pages
- `/` → `public/index.html` — Landing page (create or join)
- `/create.html` → Create a new debate room + pick name/side
- `/join.html` → Join existing room with a code
- `/room.html?code=XXXXXX` → Live debate room

## Features
- Anonymous participation — just a display name, stored in `sessionStorage`
- Multi-room support with 6-character room codes
- Live chat with side-colored message bubbles (FOR = blue, AGAINST = coral)
- Audience voting with live progress bar
- Real-time updates via Socket.IO events:
  - `user_joined` — new participant joined
  - `message_received` — new chat message
  - `vote_updated` — voting results changed

## Database Schema
- `rooms` — id, code (unique 6-char), topic, status, created_at
- `participants` — id, room_id, name, side (for/against/audience), joined_at
- `messages` — id, room_id, participant_id, content, created_at
- `votes` — id, room_id, participant_id, vote (for/against)

## API Endpoints
- `POST /api/rooms` — create room `{ topic }`
- `GET /api/rooms/:code` — get room by code
- `POST /api/rooms/:code/join` — join room `{ name, side }`
- `GET /api/rooms/:code/participants` — list participants
- `POST /api/rooms/:code/messages` — send message `{ participantId, content }`
- `GET /api/rooms/:code/messages` — get all messages
- `POST /api/rooms/:code/vote` — submit vote `{ participantId, vote }`
- `GET /api/rooms/:code/votes` — get vote counts

## Styling
- Colorful animated gradient background (purple → red → blue)
- Glass-morphism style cards centered on screen
- FOR side: blue (#4A6FA5), AGAINST side: coral (#E07A5F)
