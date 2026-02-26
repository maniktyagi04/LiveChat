"use client";

import { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Search, Users } from "lucide-react";
import { useRouter } from "next/navigation";
import { Id } from "@/convex/_generated/dataModel";
export default function UsersPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const users = useQuery(api.search.searchUsers, { searchTerm });
  const getOrCreateConversation = useMutation(api.conversations.getOrCreateConversation);
  const router = useRouter();

  const handleStartConversation = async (userId: Id<"users">) => {
    try {
      const conversationId = await getOrCreateConversation({ participantId: userId });
      router.push(`/conversations/${conversationId}`);
    } catch (error) {
      console.error("Failed to start conversation:", error);
    }
  };

  return (
    <div className="flex flex-col h-full">
      {/* Search header */}
      <div className="p-4 border-b">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search people..."
            className="pl-9 bg-muted/50 border-transparent"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {/* User list */}
      <div className="flex-1 overflow-y-auto">
        {users === undefined ? (
          <div className="space-y-1 p-2">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="flex items-center gap-3 p-3 rounded-xl animate-pulse">
                <div className="h-10 w-10 rounded-full bg-muted" />
                <div className="flex-1 space-y-1.5">
                  <div className="h-3 w-2/3 bg-muted rounded" />
                  <div className="h-3 w-1/2 bg-muted rounded" />
                </div>
              </div>
            ))}
          </div>
        ) : users.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 gap-3 text-center px-4">
            <div className="p-4 rounded-full bg-muted/50">
              <Users className="h-8 w-8 text-muted-foreground" />
            </div>
            <div>
              <p className="font-medium text-sm">
                {searchTerm ? "No results found" : "No users yet"}
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                {searchTerm
                  ? `No users match "${searchTerm}"`
                  : "Be the first to invite someone!"}
              </p>
            </div>
          </div>
        ) : (
          <div className="p-2 space-y-0.5">
            {users.map((user) => (
              <button
                key={user._id}
                onClick={() => handleStartConversation(user._id)}
                className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-accent/60 transition-colors text-left"
                id={`user-${user._id}`}
              >
                <div className="relative shrink-0">
                  <Avatar className="h-10 w-10">
                    <AvatarImage src={user.image} />
                    <AvatarFallback className="text-sm font-semibold bg-gradient-to-br from-violet-500 to-purple-600 text-white">
                      {user.name.charAt(0).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  {user.online && (
                    <span className="absolute bottom-0 right-0 h-3 w-3 bg-green-500 border-2 border-background rounded-full" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="font-medium text-sm truncate">{user.name}</p>
                    {user.online && (
                      <span className="text-[10px] font-medium text-green-600 bg-green-50 dark:bg-green-950/30 px-1.5 py-0.5 rounded-full shrink-0">
                        Online
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground truncate">{user.email}</p>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
