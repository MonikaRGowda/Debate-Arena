import { useState, useEffect } from "react";
import { useParams, Link } from "wouter";
import { useRoom, useParticipants, useMessages } from "@/hooks/use-debate";
import { useSocket } from "@/hooks/use-socket";
import { getSession, UserSession } from "@/lib/user-session";
import { ArrowLeft, Share2 } from "lucide-react";
import { ParticipantList } from "@/components/ParticipantList";
import { ChatPanel } from "@/components/ChatPanel";
import { VotingPanel } from "@/components/VotingPanel";
import { JoinOverlay } from "@/components/JoinOverlay";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";

export default function Room() {
  const { code } = useParams();
  const roomCode = code?.toUpperCase() || "";
  const { toast } = useToast();
  
  // Initialize socket listener for this room
  useSocket(roomCode);

  const { data: room, isLoading: roomLoading, error: roomError } = useRoom(roomCode);
  const { data: participants = [] } = useParticipants(roomCode);
  const { data: messages = [] } = useMessages(roomCode);

  const [session, setSession] = useState<UserSession | null>(null);
  const [showJoin, setShowJoin] = useState(false);

  useEffect(() => {
    if (roomCode) {
      const existingSession = getSession(roomCode);
      if (existingSession) {
        setSession(existingSession);
      } else {
        setShowJoin(true);
      }
    }
  }, [roomCode]);

  const copyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    toast({ title: "Link copied!", description: "Share it with others to join." });
  };

  if (roomLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-pulse flex flex-col items-center gap-4">
          <div className="w-12 h-12 rounded-full border-4 border-primary border-t-transparent animate-spin" />
          <p className="text-muted-foreground font-medium">Entering Room...</p>
        </div>
      </div>
    );
  }

  if (roomError || !room) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-4">
        <div className="glass-card p-10 rounded-3xl text-center max-w-md">
          <h1 className="font-display text-4xl font-bold mb-4 text-destructive">Room Not Found</h1>
          <p className="text-muted-foreground mb-8">The code you entered doesn't match any active debate.</p>
          <Link href="/" className="inline-flex items-center gap-2 px-6 py-3 bg-foreground text-background rounded-xl font-medium hover:opacity-90 transition-opacity">
            <ArrowLeft className="w-4 h-4" /> Return Home
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col relative overflow-hidden h-screen max-h-screen">
      
      {showJoin && <JoinOverlay roomCode={roomCode} onJoined={() => {
        setSession(getSession(roomCode));
        setShowJoin(false);
      }} />}

      {/* Header */}
      <header className="h-20 shrink-0 bg-white/40 backdrop-blur-xl border-b border-white/50 px-6 flex items-center justify-between z-10">
        <div className="flex items-center gap-4">
          <Link href="/" className="p-2 rounded-full hover:bg-black/5 transition-colors text-muted-foreground hover:text-foreground">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="font-display text-xl font-bold text-foreground truncate max-w-[300px] md:max-w-[500px]">
              {room.topic}
            </h1>
            <div className="flex items-center gap-2 text-xs text-muted-foreground mt-0.5">
              <span className="bg-primary/10 text-primary px-2 py-0.5 rounded-full font-mono tracking-wider font-bold">
                {room.code}
              </span>
              <span>•</span>
              <span>{participants.length} participants</span>
            </div>
          </div>
        </div>
        <Button variant="ghost" onClick={copyLink} className="rounded-xl gap-2 hover:bg-black/5 bg-white/50">
          <Share2 className="w-4 h-4" />
          <span className="hidden sm:inline">Share</span>
        </Button>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 overflow-hidden p-4 sm:p-6 lg:p-8 z-10">
        <div className="max-w-7xl mx-auto h-full grid grid-cols-1 lg:grid-cols-4 gap-6">
          
          {/* Left Panel: FOR */}
          <div className="hidden lg:block lg:col-span-1 h-full">
            <ParticipantList participants={participants} side="for" title="Proponents" />
          </div>

          {/* Center Panel: Chat & Voting */}
          <div className="col-span-1 lg:col-span-2 h-full flex flex-col">
            <div className="flex-1 min-h-0">
              <ChatPanel 
                roomCode={roomCode} 
                messages={messages} 
                participants={participants}
                session={session}
              />
            </div>
            <div className="shrink-0">
              <VotingPanel roomCode={roomCode} session={session} />
            </div>
          </div>

          {/* Right Panel: AGAINST */}
          <div className="hidden lg:block lg:col-span-1 h-full">
            <ParticipantList participants={participants} side="against" title="Opponents" />
          </div>
          
        </div>
      </main>
    </div>
  );
}
