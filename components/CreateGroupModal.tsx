"use client";

import { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { X, Check, Users } from "lucide-react";
import { Id } from "@/convex/_generated/dataModel";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";

interface CreateGroupModalProps {
  onClose: () => void;
}

export default function CreateGroupModal({ onClose }: CreateGroupModalProps) {
  const [groupName, setGroupName] = useState("");
  const [selectedIds, setSelectedIds] = useState<Id<"users">[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(false);

  const users = useQuery(api.search.searchUsers, { searchTerm });
  const createGroup = useMutation(api.conversations.createGroupConversation);
  const router = useRouter();

  const toggleUser = (id: Id<"users">) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleCreate = async () => {
    if (!groupName.trim() || selectedIds.length < 1) return;
    setLoading(true);
    try {
      const convId = await createGroup({ name: groupName.trim(), memberIds: selectedIds });
      router.push(`/conversations/${convId}`);
      onClose();
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="bg-card border rounded-2xl shadow-2xl w-full max-w-md flex flex-col max-h-[80vh]">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b">
          <div className="flex items-center gap-2">
            <Users className="h-5 w-5 text-primary" />
            <h2 className="font-bold text-lg">New Group Chat</h2>
          </div>
          <button onClick={onClose} className="p-1.5 hover:bg-muted rounded-full transition-colors">
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Group name */}
        <div className="p-4 border-b">
          <Input
            placeholder="Group name (required)"
            value={groupName}
            onChange={(e) => setGroupName(e.target.value)}
            className="font-medium"
          />
        </div>

        {/* Selected chips */}
        {selectedIds.length > 0 && (
          <div className="flex flex-wrap gap-2 px-4 py-2 border-b">
            {selectedIds.map((id) => {
              const user = users?.find((u) => u._id === id);
              return (
                <span
                  key={id}
                  className="flex items-center gap-1 text-xs bg-primary/10 text-primary rounded-full px-2.5 py-1"
                >
                  {user?.name}
                  <button onClick={() => toggleUser(id)}><X className="h-3 w-3" /></button>
                </span>
              );
            })}
          </div>
        )}

        {/* Search */}
        <div className="px-4 pt-3 pb-2">
          <Input
            placeholder="Search people to add..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="bg-muted/50"
          />
        </div>

        {/* User list */}
        <div className="flex-1 overflow-y-auto px-2 pb-2">
          {users === undefined ? (
            <p className="text-center text-sm text-muted-foreground py-6">Loading...</p>
          ) : users.length === 0 ? (
            <p className="text-center text-sm text-muted-foreground py-6">No users found</p>
          ) : (
            users.map((u) => {
              const isSelected = selectedIds.includes(u._id);
              return (
                <button
                  key={u._id}
                  onClick={() => toggleUser(u._id)}
                  className={cn(
                    "w-full flex items-center gap-3 p-3 rounded-xl transition-colors text-left",
                    isSelected ? "bg-primary/10" : "hover:bg-muted/60"
                  )}
                >
                  <div className="relative">
                    <Avatar className="h-9 w-9">
                      <AvatarImage src={u.image} />
                      <AvatarFallback className="text-sm">{u.name.charAt(0)}</AvatarFallback>
                    </Avatar>
                    {u.online && (
                      <span className="absolute bottom-0 right-0 h-2.5 w-2.5 bg-green-500 border-2 border-card rounded-full" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm truncate">{u.name}</p>
                    <p className="text-xs text-muted-foreground truncate">{u.email}</p>
                  </div>
                  <div className={cn(
                    "h-5 w-5 rounded-full border-2 flex items-center justify-center transition-colors",
                    isSelected
                      ? "bg-primary border-primary text-primary-foreground"
                      : "border-muted-foreground/30"
                  )}>
                    {isSelected && <Check className="h-3 w-3" />}
                  </div>
                </button>
              );
            })
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t flex justify-between items-center gap-3">
          <p className="text-xs text-muted-foreground">
            {selectedIds.length} selected
          </p>
          <div className="flex gap-2">
            <Button variant="outline" onClick={onClose}>Cancel</Button>
            <Button
              onClick={handleCreate}
              disabled={!groupName.trim() || selectedIds.length < 1 || loading}
            >
              {loading ? "Creating..." : "Create Group"}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
