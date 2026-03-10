// Helper to manage anonymous user session per room
export type UserSession = {
  participantId: number;
  name: string;
  side: 'for' | 'against' | 'audience';
};

export function getSession(roomCode: string): UserSession | null {
  try {
    const data = sessionStorage.getItem(`debate_session_${roomCode}`);
    return data ? JSON.parse(data) : null;
  } catch {
    return null;
  }
}

export function saveSession(roomCode: string, session: UserSession) {
  sessionStorage.setItem(`debate_session_${roomCode}`, JSON.stringify(session));
}

export function clearSession(roomCode: string) {
  sessionStorage.removeItem(`debate_session_${roomCode}`);
}
