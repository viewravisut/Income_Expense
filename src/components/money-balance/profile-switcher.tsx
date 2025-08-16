"use client";

import { useState } from "react";
import { User, Users, PlusCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogTrigger,
  DialogClose,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { Profile } from "@/lib/types";

interface ProfileSwitcherProps {
  profiles: Profile[];
  currentProfileId: string | null;
  onCreate: (name: string) => void;
  onSelect: (id: string) => void;
}

export function ProfileSwitcher({
  profiles,
  currentProfileId,
  onCreate,
  onSelect,
}: ProfileSwitcherProps) {
  const [newProfileName, setNewProfileName] = useState("");
  const [isCreateDialogOpen, setCreateDialogOpen] = useState(false);

  const handleCreateProfile = () => {
    if (newProfileName.trim()) {
      onCreate(newProfileName.trim());
      setNewProfileName("");
      setCreateDialogOpen(false);
    }
  };
  
  const currentProfile = profiles.find(p => p.id === currentProfileId);

  return (
    <div className="flex items-center gap-2">
      <Users className="h-5 w-5 text-muted-foreground" />
      <Select onValueChange={onSelect} value={currentProfileId ?? undefined}>
        <SelectTrigger className="w-[180px]">
          <SelectValue placeholder="Select a profile...">
            {currentProfile?.name}
          </SelectValue>
        </SelectTrigger>
        <SelectContent>
          {profiles.map((profile) => (
            <SelectItem key={profile.id} value={profile.id}>
              {profile.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Dialog open={isCreateDialogOpen} onOpenChange={setCreateDialogOpen}>
        <DialogTrigger asChild>
          <Button variant="ghost" size="icon">
            <PlusCircle className="h-5 w-5" />
          </Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create New Profile</DialogTitle>
            <DialogDescription>
              Enter a name for the new profile.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="name" className="text-right">
                Name
              </Label>
              <Input
                id="name"
                value={newProfileName}
                onChange={(e) => setNewProfileName(e.target.value)}
                className="col-span-3"
                placeholder="e.g., John Doe"
              />
            </div>
          </div>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline">Cancel</Button>
            </DialogClose>
            <Button onClick={handleCreateProfile}>Create</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
