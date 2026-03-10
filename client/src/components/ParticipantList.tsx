import { User } from "lucide-react";
import { type Participant } from "@shared/schema";

interface Props {
  participants: Participant[];
  side: "for" | "against";
  title: string;
}

export function ParticipantList({ participants, side, title }: Props) {
  const filtered = participants.filter((p) => p.side === side);
  const colorClass = side === "for" ? "text-primary" : "text-secondary";
  const bgClass = side === "for" ? "bg-primary/10" : "bg-secondary/10";
  const borderClass = side === "for" ? "border-primary/20" : "border-secondary/20";

  return (
    <div className={`glass-card rounded-3xl p-6 h-full flex flex-col border ${borderClass}`}>
      <h3 className={`font-display text-xl font-bold mb-4 flex items-center gap-2 ${colorClass}`}>
        {side === "for" ? "Proponents" : "Opponents"}
        <span className="text-sm font-sans font-normal px-2 py-0.5 rounded-full bg-black/5 text-foreground/70">
          {filtered.length}
        </span>
      </h3>
      
      <div className="flex-1 overflow-y-auto pr-2 space-y-3">
        {filtered.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-muted-foreground opacity-60">
            <User className="w-12 h-12 mb-2 stroke-1" />
            <p className="text-sm text-center">Waiting for participants...</p>
          </div>
        ) : (
          filtered.map((p) => (
            <div 
              key={p.id} 
              className={`flex items-center gap-3 p-3 rounded-2xl ${bgClass} transition-all`}
            >
              <div className={`w-10 h-10 rounded-full flex items-center justify-center bg-white shadow-sm font-display font-bold ${colorClass}`}>
                {p.name.charAt(0).toUpperCase()}
              </div>
              <span className="font-medium text-foreground">{p.name}</span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
