import { motion } from "framer-motion";
import { useSubmitVote, useVotes } from "@/hooks/use-debate";
import { UserSession } from "@/lib/user-session";
import { ThumbsUp, ThumbsDown } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface Props {
  roomCode: string;
  session: UserSession | null;
}

export function VotingPanel({ roomCode, session }: Props) {
  const { data: votes } = useVotes(roomCode);
  const submitVote = useSubmitVote(roomCode);
  const { toast } = useToast();

  const forVotes = votes?.for || 0;
  const againstVotes = votes?.against || 0;
  const totalVotes = forVotes + againstVotes;
  const forPercentage = totalVotes > 0 ? (forVotes / totalVotes) * 100 : 50;

  const handleVote = (side: "for" | "against") => {
    if (!session) {
      toast({ title: "Action required", description: "You must join to vote." });
      return;
    }
    submitVote.mutate({ participantId: session.participantId, vote: side });
  };

  return (
    <div className="glass-card rounded-3xl p-6 mt-6 border-white/50">
      <div className="flex justify-between items-center mb-6">
        <h3 className="font-display text-xl font-bold">Audience Verdict</h3>
        <span className="text-sm text-muted-foreground bg-white/50 px-3 py-1 rounded-full border border-white/40">
          {totalVotes} total votes
        </span>
      </div>

      <div className="relative h-6 w-full rounded-full bg-secondary/20 overflow-hidden flex shadow-inner">
        <motion.div
          initial={{ width: "50%" }}
          animate={{ width: `${forPercentage}%` }}
          transition={{ duration: 1, type: "spring", bounce: 0.4 }}
          className="h-full bg-primary"
        />
        <motion.div
          initial={{ width: "50%" }}
          animate={{ width: `${100 - forPercentage}%` }}
          transition={{ duration: 1, type: "spring", bounce: 0.4 }}
          className="h-full bg-secondary"
        />
      </div>

      <div className="flex justify-between items-center mt-6">
        <button
          onClick={() => handleVote("for")}
          disabled={submitVote.isPending || !session}
          className="flex items-center gap-2 px-6 py-3 rounded-2xl bg-primary/10 text-primary hover:bg-primary hover:text-white transition-all duration-300 font-semibold disabled:opacity-50"
        >
          <ThumbsUp className="w-4 h-4" />
          Support ({forVotes})
        </button>

        <button
          onClick={() => handleVote("against")}
          disabled={submitVote.isPending || !session}
          className="flex items-center gap-2 px-6 py-3 rounded-2xl bg-secondary/10 text-secondary hover:bg-secondary hover:text-white transition-all duration-300 font-semibold disabled:opacity-50"
        >
          Oppose ({againstVotes})
          <ThumbsDown className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
