import { useState, useRef, useEffect } from "react";
import { Send } from "lucide-react";
import { format } from "date-fns";
import { type Message, type Participant } from "@shared/schema";
import { useSendMessage } from "@/hooks/use-debate";
import { UserSession } from "@/lib/user-session";

interface Props {
  roomCode: string;
  messages: Message[];
  participants: Participant[];
  session: UserSession | null;
}

export function ChatPanel({ roomCode, messages, participants, session }: Props) {
  const [input, setInput] = useState("");
  const sendMessage = useSendMessage(roomCode);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = () => {
    if (!input.trim() || !session) return;
    sendMessage.mutate(
      { participantId: session.participantId, content: input },
      { onSuccess: () => setInput("") }
    );
  };

  return (
    <div className="glass-card rounded-3xl h-full flex flex-col overflow-hidden relative">
      <div className="flex-1 overflow-y-auto p-6 space-y-6" ref={scrollRef}>
        {messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-muted-foreground opacity-60">
            <p>No messages yet. Start the debate!</p>
          </div>
        ) : (
          messages.map((msg) => {
            const author = participants.find((p) => p.id === msg.participantId);
            const isMe = session?.participantId === msg.participantId;
            const isFor = author?.side === "for";
            const sideColor = isFor ? "text-primary bg-primary/10" : (author?.side === "against" ? "text-secondary bg-secondary/10" : "text-foreground bg-black/5");
            const bubbleColor = isMe 
              ? "bg-foreground text-background rounded-tr-sm" 
              : `bg-white border border-white/40 shadow-sm rounded-tl-sm ${isFor ? 'border-l-primary/30' : 'border-l-secondary/30'}`;

            return (
              <div key={msg.id} className={`flex flex-col ${isMe ? "items-end" : "items-start"}`}>
                <div className="flex items-center gap-2 mb-1.5 px-1">
                  {!isMe && (
                    <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${sideColor}`}>
                      {author?.name || "Unknown"}
                    </span>
                  )}
                  <span className="text-[10px] text-muted-foreground">
                    {msg.createdAt ? format(new Date(msg.createdAt), "HH:mm") : ""}
                  </span>
                </div>
                <div className={`max-w-[80%] px-5 py-3.5 rounded-2xl text-[15px] leading-relaxed ${bubbleColor}`}>
                  {msg.content}
                </div>
              </div>
            );
          })
        )}
      </div>

      <div className="p-4 bg-white/40 border-t border-white/30 backdrop-blur-md">
        {session && session.side !== "audience" ? (
          <div className="relative flex items-center">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Type your argument..."
              className="w-full pl-6 pr-14 py-4 rounded-2xl bg-white border border-white/60 shadow-sm focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all"
              onKeyDown={(e) => e.key === "Enter" && handleSend()}
              disabled={sendMessage.isPending}
            />
            <button
              onClick={handleSend}
              disabled={!input.trim() || sendMessage.isPending}
              className="absolute right-2 p-3 rounded-xl bg-foreground text-background hover:bg-foreground/90 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <div className="text-center py-3 text-muted-foreground text-sm bg-white/50 rounded-2xl border border-white/40">
            {session ? "Audience members cannot send messages." : "Join the room to participate."}
          </div>
        )}
      </div>
    </div>
  );
}
