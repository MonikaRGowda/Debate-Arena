import { useState } from "react";
import { useLocation } from "wouter";
import { useCreateRoom } from "@/hooks/use-debate";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CreateRoomDialog({ open, onOpenChange }: Props) {
  const [topic, setTopic] = useState("");
  const createRoom = useCreateRoom();
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const handleCreate = () => {
    if (!topic.trim()) return;
    createRoom.mutate(topic, {
      onSuccess: (room) => {
        toast({ title: "Room created successfully!", description: `Code: ${room.code}` });
        onOpenChange(false);
        setLocation(`/room/${room.code}`);
      },
      onError: (err) => {
        toast({ variant: "destructive", title: "Failed to create room", description: err.message });
      }
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md border-white/40 bg-white/90 backdrop-blur-xl shadow-2xl rounded-3xl">
        <DialogHeader>
          <DialogTitle className="font-display text-2xl text-primary">Start a New Debate</DialogTitle>
          <DialogDescription className="text-muted-foreground">
            Propose a topic for discussion. Others can join using the unique code generated.
          </DialogDescription>
        </DialogHeader>
        <div className="py-6">
          <div className="grid gap-2">
            <Label htmlFor="topic" className="text-foreground font-medium">Debate Topic</Label>
            <Input
              id="topic"
              placeholder="e.g., Artificial Intelligence will save humanity"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              className="rounded-xl border-border/50 focus:border-primary focus:ring-primary/20 transition-all py-6 text-base"
              onKeyDown={(e) => e.key === "Enter" && handleCreate()}
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="ghost" onClick={() => onOpenChange(false)} className="rounded-xl hover:bg-black/5">
            Cancel
          </Button>
          <Button 
            onClick={handleCreate} 
            disabled={!topic.trim() || createRoom.isPending}
            className="rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg shadow-primary/20 transition-all px-8"
          >
            {createRoom.isPending ? "Creating..." : "Create Room"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
