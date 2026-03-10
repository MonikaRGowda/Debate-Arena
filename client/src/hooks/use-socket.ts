import { useEffect, useRef } from 'react';
import { io, Socket } from 'socket.io-client';
import { useQueryClient } from '@tanstack/react-query';
import { api, buildUrl } from '@shared/routes';
import { WS_EVENTS } from '@shared/schema';

// Singleton socket instance to prevent multiple connections
let socketInstance: Socket | null = null;

export function useSocket(roomCode?: string) {
  const queryClient = useQueryClient();
  const socketRef = useRef<Socket | null>(null);

  useEffect(() => {
    if (!socketInstance) {
      socketInstance = io({ path: '/api/socket', autoConnect: true });
    }
    socketRef.current = socketInstance;

    const socket = socketRef.current;

    // Event Listeners
    const onUserJoined = () => {
      if (roomCode) {
        queryClient.invalidateQueries({ queryKey: [buildUrl(api.participants.list.path, { code: roomCode })] });
      }
    };

    const onMessageReceived = () => {
      if (roomCode) {
        queryClient.invalidateQueries({ queryKey: [buildUrl(api.messages.list.path, { code: roomCode })] });
      }
    };

    const onVoteUpdated = () => {
      if (roomCode) {
        queryClient.invalidateQueries({ queryKey: [buildUrl(api.votes.results.path, { code: roomCode })] });
      }
    };

    const onRoomUpdated = () => {
      if (roomCode) {
        queryClient.invalidateQueries({ queryKey: [buildUrl(api.rooms.get.path, { code: roomCode })] });
      }
    };

    socket.on(WS_EVENTS.USER_JOINED, onUserJoined);
    socket.on(WS_EVENTS.MESSAGE_RECEIVED, onMessageReceived);
    socket.on(WS_EVENTS.VOTE_UPDATED, onVoteUpdated);
    socket.on(WS_EVENTS.ROOM_STATE_UPDATED, onRoomUpdated);

    return () => {
      socket.off(WS_EVENTS.USER_JOINED, onUserJoined);
      socket.off(WS_EVENTS.MESSAGE_RECEIVED, onMessageReceived);
      socket.off(WS_EVENTS.VOTE_UPDATED, onVoteUpdated);
      socket.off(WS_EVENTS.ROOM_STATE_UPDATED, onRoomUpdated);
    };
  }, [roomCode, queryClient]);

  return socketRef.current;
}
