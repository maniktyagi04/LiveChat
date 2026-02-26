"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import { formatMessageTimestamp } from "@/lib/formatTime";
import { MessageSquare, Users } from "lucide-react";

function ConversationSkeleton() {
  return (
    <div className="flex items-center gap-3 p-4 border-b animate-pulse">
      <div className="rounded-full bg-muted h-10 w-10 shrink-0" />
      <div className="flex-1 space-y-2">
        <div className="h-3 bg-muted rounded w-2/3" />
        <div className="h-3 bg-muted rounded w-1/2" />
      </div>
    </div>
  );
}

export default function ConversationList() {
  const conversations = useQuery(api.messages.getConversationsWithLastMessage);
  const { id } = useParams();

  if (conversations === undefined) {
    return (
      <div className="flex-1 overflow-y-auto">
        {[...Array(5)].map((_, i) => <ConversationSkeleton key={i} />)}
      </div>
    );
  }

  if (conversations.length === 0) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-6 text-center gap-4">
        <div className="p-5 rounded-full bg-muted/50">
          <MessageSquare className="h-8 w-8 text-muted-foreground" />
        </div>
        <div>
          <p className="font-medium text-sm">No conversations yet</p>
          <p className="text-xs text-muted-foreground mt-1">Find someone to chat with</p>
        </div>
        <Link href="/users" className="text-xs text-primary font-medium hover:underline">
          Discover people →
        </Link>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto">
      {conversations.map((conv) => {
        const isActive = id === conv._id;
        const displayName = conv.isGroup
          ? conv.name ?? "Group Chat"
          : conv.otherUser?.name ?? "Unknown";
        const displayImage = conv.isGroup ? undefined : conv.otherUser?.image;
        const displayInitial = displayName.charAt(0).toUpperCase();
        const isOnline = !conv.isGroup && conv.otherUser?.online;
        const previewText = conv.lastMessage
          ? conv.lastMessage.deleted
            ? "This message was deleted"
            : conv.lastMessage.content
          : "Start a conversation";

        return (
          <Link
            key={conv._id}
            href={`/conversations/${conv._id}`}
            className={cn(
              "flex items-center gap-3 p-4 hover:bg-accent/50 transition-colors border-b border-border/50",
              isActive && "bg-accent"
            )}
          >
            {/* Avatar with online indicator */}
            <div className="relative shrink-0">
              <Avatar className="h-11 w-11">
                <AvatarImage src={displayImage} />
                <AvatarFallback className="text-sm font-semibold bg-gradient-to-br from-purple-500 to-indigo-600 text-white">
                  {conv.isGroup ? <Users className="h-5 w-5" /> : displayInitial}
                </AvatarFallback>
              </Avatar>
              {isOnline && (
                <span className="absolute bottom-0.5 right-0.5 h-3 w-3 bg-green-500 border-2 border-background rounded-full" />
              )}
            </div>

            {/* Info */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-sm truncate">{displayName}</span>
                <span className="text-[10px] text-muted-foreground whitespace-nowrap shrink-0">
                  {conv.lastMessage
                    ? formatMessageTimestamp(conv.lastMessage.createdAt)
                    : ""}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2 mt-0.5">
                <p className={cn("text-xs truncate", conv.lastMessage?.deleted ? "italic text-muted-foreground/70" : "text-muted-foreground")}>
                  {previewText}
                </p>
                {conv.unreadCount > 0 && (
                  <span className="shrink-0 text-[10px] font-bold bg-primary text-primary-foreground rounded-full min-w-[18px] h-[18px] flex items-center justify-center px-1">
                    {conv.unreadCount > 99 ? "99+" : conv.unreadCount}
                  </span>
                )}
              </div>
              {conv.isGroup && (
                <p className="text-[10px] text-muted-foreground/60 mt-0.5">
                  {conv.memberCount} members
                </p>
              )}
            </div>
          </Link>
        );
      })}
    </div>
  );
}
