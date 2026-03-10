## Packages
socket.io-client | Real-time WebSocket communication for chat and voting
framer-motion | Smooth page transitions and interactive animations
date-fns | Formatting timestamps in chat messages
clsx | Utility for constructing className strings conditionally
tailwind-merge | Utility to merge tailwind classes safely

## Notes
- WebSocket connects to `/api/socket` path.
- The app uses `sessionStorage` to keep track of the user's anonymous session per room (`debate_session_${roomCode}`).
- Expects standard REST API endpoints as defined in the routes manifest.
