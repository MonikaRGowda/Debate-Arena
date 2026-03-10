import { useState } from "react";
import { useJoinRoom } from "@/hooks/use-debate";
import { saveSession } from "@/lib/user-session";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Check, X, Eye } from "lucide-react";

export function JoinOverlay({ roomCode, onJoined }: { roomCode: string, onJoined: () => void }) {
  const [name, setName] = useState("");
  const [side, setSide] = useState<"for" | "against" | "audience" | null>(null);
  const joinRoom = useJoinRoom(roomCode);
  const { toast } = useToast();

  const handleJoin = () => {
    if (!name.trim() || !side) return;
    
    joinRoom.mutate({ name, side }, {
      onSuccess: (participant) => {
        saveSession(roomCode, {
          participantId: participant.id,
          name: participant.name,
          side: participant.side as any
        });
        onJoined();
      },
      onError: (err) => {
        toast({ variant: "destructive", title: "Could not join", description: err.message });
      }
    });
  };

  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center bg-background/40 backdrop-blur-sm p-4">
      <div className="glass-card max-w-md w-full p-8 rounded-[2rem] shadow-2xl">
        <h2 className="font-display text-3xl font-bold mb-2 text-center text-foreground">Join Debate</h2>
        <p className="text-center text-muted-foreground mb-8">Choose your stance and enter your alias.</p>

        <div className="space-y-6">
          <div className="space-y-2">
            <Label>Your Name / Alias</Label>
            <Input 
              placeholder="e.g., Socrates" 
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="py-6 rounded-xl text-lg bg-white/50 border-white/60"
            />
          </div>

          <div className="space-y-3">
            <Label>Choose your role</Label>
            <div className="grid grid-cols-3 gap-3">
              <button
                onClick={() => setSide("for")}
                className={`p-4 rounded-xl flex flex-col items-center gap-2 border-2 transition-all ${
                  side === "for" ? "border-primary bg-primary/10 text-primary" : "border-transparent bg-white/50 hover:bg-white text-muted-foreground"
                }`}
              >
                <Check className="w-6 h-6" />
                <span className="font-medium">For</span>
              </button>
              
              <button
                onClick={() => setSide("against")}
                className={`p-4 rounded-xl flex flex-col items-center gap-2 border-2 transition-all ${
                  side === "against" ? "border-secondary bg-secondary/10 text-secondary" : "border-transparent bg-white/50 hover:bg-white text-muted-foreground"
                }`}
              >
                <X className="w-6 h-6" />
                <span className="font-medium">Against</span>
              </button>

              <button
                onClick={() => setSide("audience")}
                className={`p-4 rounded-xl flex flex-col items-center gap-2 border-2 transition-all ${
                  side === "audience" ? "border-foreground bg-foreground/5 text-foreground" : "border-transparent bg-white/50 hover:bg-white text-muted-foreground"
                }`}
              >
                <Eye className="w-6 h-6" />
                <span className="font-medium">Audience</span>
              </button>
            </div>
          </div>

          <Button 
            className="w-full py-6 rounded-xl text-lg mt-4 bg-foreground text-background hover:bg-foreground/90 transition-all"
            disabled={!name.trim() || !side || joinRoom.isPending}
            onClick={handleJoin}
          >
            {joinRoom.isPending ? "Joining..." : "Enter Room"}
          </Button>
        </div>
      </div>
    </div>
  );
}
