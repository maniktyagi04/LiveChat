"use client";

import { cn } from "@/lib/utils";
import { formatMessageTimestamp } from "@/lib/formatTime";
import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useState } from "react";
import { Trash2 } from "lucide-react";
import { Id } from "@/convex/_generated/dataModel";

const REACTIONS = ["👍", "❤️", "😂", "😮", "😢"];

interface Reaction {
  emoji: string;
  count: number;
  users: string[];
}

interface Message {
  _id: Id<"messages">;
  content: string;
  createdAt: number;
  deleted: boolean;
  clerkId?: string;
  senderName?: string;
  senderImage?: string;
  reactions?: Reaction[];
}

export default function MessageBubble({
  message,
  isOwn,
}: {
  message: Message;
  isOwn: boolean;
  conversationId?: Id<"conversations">;
}) {
  const [showReactions, setShowReactions] = useState(false);
  const toggleReaction = useMutation(api.reactions.toggleReaction);
  const deleteMessage = useMutation(api.messages.deleteMessage);

  const handleReaction = async (emoji: string) => {
    await toggleReaction({ messageId: message._id, emoji });
    setShowReactions(false);
  };

  const handleDelete = async () => {
    await deleteMessage({ messageId: message._id });
  };

  const reactions = message.reactions ?? [];

  return (
    <div className={cn("flex flex-col mb-3 group", isOwn ? "items-end" : "items-start")}>
      {/* Sender Name (for replies in group) */}
      {!isOwn && message.senderName && (
        <span className="text-xs font-medium text-muted-foreground mb-1 ml-1">
          {message.senderName}
        </span>
      )}

      <div className="relative flex items-end gap-1">
        {/* Action buttons (appear on hover for own messages) */}
        {isOwn && !message.deleted && (
          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity order-first">
            <button
              onClick={handleDelete}
              className="p-1 rounded hover:bg-destructive/20 text-muted-foreground hover:text-destructive transition-colors"
              title="Delete message"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        {/* Emoji picker button (all messages, on hover) */}
        {!message.deleted && (
          <div className={cn(
            "relative flex items-center opacity-0 group-hover:opacity-100 transition-opacity",
            isOwn ? "order-first" : "order-last"
          )}>
            <button
              onClick={() => setShowReactions(!showReactions)}
              className="p-1 text-lg leading-none hover:scale-110 transition-transform"
              title="React"
            >
              😊
            </button>
            {showReactions && (
              <div className={cn(
                "absolute bottom-8 z-20 flex gap-1 bg-popover border rounded-full px-3 py-1.5 shadow-lg",
                isOwn ? "right-0" : "left-0"
              )}>
                {REACTIONS.map((emoji) => (
                  <button
                    key={emoji}
                    onClick={() => handleReaction(emoji)}
                    className="text-xl hover:scale-125 transition-transform"
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Bubble */}
        <div
          className={cn(
            "w-fit max-w-[85%] md:max-w-[70%] px-4 py-2 rounded-2xl text-sm shadow-sm",
            isOwn
              ? "bg-primary text-primary-foreground rounded-br-none"
              : "bg-card border border-border rounded-bl-none",
            message.deleted && "opacity-60"
          )}
        >
          {message.deleted ? (
            <span className="italic text-xs opacity-80">This message was deleted</span>
          ) : (
            <div className="whitespace-pre-wrap [word-break:break-word]">{message.content}</div>
          )}
        </div>
      </div>

      {/* Reactions */}
      {reactions.length > 0 && (
        <div className={cn("flex flex-wrap gap-1 mt-1", isOwn ? "justify-end mr-1" : "justify-start ml-1")}>
          {reactions.map((r) => (
            <button
              key={r.emoji}
              onClick={() => handleReaction(r.emoji)}
              title={r.users.join(", ")}
              className="flex items-center gap-1 text-xs bg-muted/70 hover:bg-muted rounded-full px-2 py-0.5 transition-colors border border-border/50"
            >
              <span>{r.emoji}</span>
              <span className="font-medium text-muted-foreground">{r.count}</span>
            </button>
          ))}
        </div>
      )}

      {/* Timestamp */}
      <span className="text-[10px] text-muted-foreground/60 mt-1 px-1">
        {formatMessageTimestamp(message.createdAt)}
      </span>
    </div>
  );
}
