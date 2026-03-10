import { useState } from "react";
import { useLocation } from "wouter";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function JoinRoomDialog({ open, onOpenChange }: Props) {
  const [code, setCode] = useState("");
  const [, setLocation] = useLocation();

  const handleJoin = () => {
    if (!code.trim()) return;
    onOpenChange(false);
    setLocation(`/room/${code.trim().toUpperCase()}`);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md border-white/40 bg-white/90 backdrop-blur-xl shadow-2xl rounded-3xl">
        <DialogHeader>
          <DialogTitle className="font-display text-2xl text-secondary">Join a Debate</DialogTitle>
          <DialogDescription className="text-muted-foreground">
            Enter the 6-character room code to enter the discussion.
          </DialogDescription>
        </DialogHeader>
        <div className="py-6">
          <div className="grid gap-2">
            <Label htmlFor="code" className="text-foreground font-medium">Room Code</Label>
            <Input
              id="code"
              placeholder="e.g., ABCDEF"
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              maxLength={6}
              className="rounded-xl border-border/50 focus:border-secondary focus:ring-secondary/20 transition-all py-6 text-base tracking-[0.2em] font-semibold text-center uppercase placeholder:tracking-normal placeholder:font-normal"
              onKeyDown={(e) => e.key === "Enter" && handleJoin()}
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="ghost" onClick={() => onOpenChange(false)} className="rounded-xl hover:bg-black/5">
            Cancel
          </Button>
          <Button 
            onClick={handleJoin} 
            disabled={code.length < 4}
            className="rounded-xl bg-secondary hover:bg-secondary/90 text-primary-foreground shadow-lg shadow-secondary/20 transition-all px-8"
          >
            Enter Room
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
