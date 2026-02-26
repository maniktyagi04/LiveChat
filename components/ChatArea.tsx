"use client";

import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useState, useRef, useEffect, useCallback } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Send, ChevronLeft, ChevronDown, Users, AlertCircle, RefreshCw } from "lucide-react";
import MessageBubble from "@/components/MessageBubble";
import TypingIndicator from "@/components/TypingIndicator";
import { useUser } from "@clerk/nextjs";
import Link from "next/link";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Id } from "@/convex/_generated/dataModel";
import { toast } from "sonner";

interface SendError {
  content: string;
  error: string;
}

export default function ChatArea({ conversationId }: { conversationId: string }) {
  const [content, setContent] = useState("");
  const [sendError, setSendError] = useState<SendError | null>(null);
  const [isAtBottom, setIsAtBottom] = useState(true);
  const [showNewMessages, setShowNewMessages] = useState(false);

  const convId = conversationId as Id<"conversations">;

  const messages = useQuery(api.messages.getMessages, { conversationId: convId });
  const typingUsers = useQuery(api.typing.getTypingUsers, { conversationId: convId });
  const conversationDetails = useQuery(api.conversations.getConversationDetails, { conversationId: convId });
  const sendMessageMutation = useMutation(api.messages.sendMessage);
  const setTypingMutation = useMutation(api.typing.setTyping);
  const markAsRead = useMutation(api.messages.markAsRead);

  const { user } = useUser();
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const typingTimerRef = useRef<NodeJS.Timeout | null>(null);
  const prevMessageCountRef = useRef(0);

  // Request notification permission and mark as read
  useEffect(() => {
    markAsRead({ conversationId: convId });
    if ("Notification" in window && Notification.permission === "default") {
      Notification.requestPermission();
    }
  }, [convId, markAsRead]);

  // Smart auto-scroll
  const scrollToBottom = useCallback((behavior: ScrollBehavior = "smooth") => {
    messagesEndRef.current?.scrollIntoView({ behavior });
    setShowNewMessages(false);
  }, []);

  useEffect(() => {
    if (!messages) return;
    const newCount = messages.length;
    if (newCount > prevMessageCountRef.current) {
      const lastMsg = messages[messages.length - 1];
      const isFromOthers = lastMsg.clerkId !== user?.id;

      if (isAtBottom) {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
      } else if (prevMessageCountRef.current > 0) {
        // Queue the state update to avoid synchronous update error
        setTimeout(() => setShowNewMessages(true), 0);
      }

      // Notification logic
      if (isFromOthers && prevMessageCountRef.current > 0) {
        // In-app toast
        toast.info(`New message from ${lastMsg.senderName || "User"}`, {
          description: lastMsg.content,
          action: {
            label: "View",
            onClick: () => scrollToBottom(),
          },
        });

        // Browser notification if tab is hidden
        if (document.visibilityState === "hidden" && Notification.permission === "granted") {
          new Notification(`New message from ${lastMsg.senderName || "User"}`, {
            body: lastMsg.content,
            icon: lastMsg.senderImage || "/favicon.ico",
          });
        }
      }
    }
    prevMessageCountRef.current = newCount;
  }, [messages, isAtBottom, user?.id, scrollToBottom]);

  // Initial scroll to bottom on mount only
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "instant" as ScrollBehavior });
  }, []); // intentionally empty - mount only

  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const el = e.currentTarget;
    const atBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 80;
    setIsAtBottom(atBottom);
    if (atBottom) setShowNewMessages(false);
  };

  const handleTyping = (value: string) => {
    setContent(value);
    setTypingMutation({ conversationId: convId, isTyping: true });
    if (typingTimerRef.current) clearTimeout(typingTimerRef.current);
    typingTimerRef.current = setTimeout(() => {
      setTypingMutation({ conversationId: convId, isTyping: false });
    }, 2000); // Reset after 2 seconds of inactivity
  };

  // Cleanup typing on unmount or conversation change
  useEffect(() => {
    return () => {
      if (typingTimerRef.current) clearTimeout(typingTimerRef.current);
      setTypingMutation({ conversationId: convId, isTyping: false }).catch(() => {});
    };
  }, [convId, setTypingMutation]);

  const handleSend = async (e?: React.FormEvent, retryContent?: string) => {
    e?.preventDefault();
    const msgContent = retryContent ?? content;
    if (!msgContent.trim()) return;

    try {
      setSendError(null);
      await sendMessageMutation({ conversationId: convId, content: msgContent.trim() });
      if (!retryContent) setContent("");
      if (typingTimerRef.current) clearTimeout(typingTimerRef.current);
      scrollToBottom();
    } catch {
      setSendError({ content: msgContent, error: "Failed to send. Check your connection." });
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const conv = conversationDetails;
  const displayName = conv?.isGroup
    ? conv.name ?? "Group Chat"
    : conv?.otherUser?.name ?? "Loading...";
  const displayImage = conv?.isGroup ? undefined : conv?.otherUser?.image;
  const isOnline = !conv?.isGroup && conv?.otherUser?.online;

  if (messages === undefined) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="flex flex-col items-center gap-3 text-muted-foreground">
          <div className="h-8 w-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
          <p className="text-sm">Loading messages...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col min-h-0 bg-background">
      {/* Header */}
      <header className="px-4 py-3 border-b flex items-center gap-3 bg-card/60 backdrop-blur shrink-0">
        <Link href="/conversations" className="md:hidden">
          <Button variant="ghost" size="icon" className="h-8 w-8">
            <ChevronLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div className="relative">
          <Avatar className="h-9 w-9">
            <AvatarImage src={displayImage} />
            <AvatarFallback className="bg-gradient-to-br from-purple-500 to-indigo-600 text-white text-sm font-semibold">
              {conv?.isGroup ? <Users className="h-4 w-4" /> : displayName.charAt(0)}
            </AvatarFallback>
          </Avatar>
          {isOnline && (
            <span className="absolute bottom-0 right-0 h-2.5 w-2.5 bg-green-500 border-2 border-card rounded-full" />
          )}
        </div>
        <div className="flex-1 min-w-0">
          <h2 className="font-semibold text-sm truncate">{displayName}</h2>
          <p className="text-xs text-muted-foreground">
            {conv?.isGroup
              ? `${conv.memberCount} members`
              : isOnline
              ? "Online"
              : "Offline"}
          </p>
        </div>
      </header>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto relative" onScroll={handleScroll}>
        <div className="p-4 space-y-1">
          {messages.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 gap-4 text-center">
              <div className="p-5 rounded-full bg-muted/50">
                <Send className="h-8 w-8 text-muted-foreground" />
              </div>
              <div>
                <p className="font-medium">No messages yet</p>
                <p className="text-sm text-muted-foreground mt-1">Say hi to start the conversation!</p>
              </div>
            </div>
          ) : (
            messages.map((msg) => (
              <MessageBubble
                key={msg._id}
                message={msg}
                isOwn={msg.clerkId === user?.id}
                conversationId={convId}
              />
            ))
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* New messages button */}
        {showNewMessages && (
          <button
            onClick={() => scrollToBottom()}
            className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-primary text-primary-foreground text-xs font-medium px-3 py-1.5 rounded-full shadow-lg flex items-center gap-1.5 hover:opacity-90 transition-opacity"
          >
            <ChevronDown className="h-3.5 w-3.5" />
            New messages
          </button>
        )}
      </div>

      {/* Typing indicator */}
      <TypingIndicator names={typingUsers ?? []} />

      {/* Send error banner */}
      {sendError && (
        <div className="mx-4 mb-2 px-3 py-2 bg-destructive/10 border border-destructive/20 rounded-lg flex items-center gap-2">
          <AlertCircle className="h-4 w-4 text-destructive shrink-0" />
          <p className="text-xs text-destructive flex-1">{sendError.error}</p>
          <Button
            variant="ghost"
            size="sm"
            className="h-7 text-xs"
            onClick={() => handleSend(undefined, sendError.content)}
          >
            <RefreshCw className="h-3 w-3 mr-1" />
            Retry
          </Button>
        </div>
      )}

      {/* Input */}
      <form onSubmit={handleSend} className="p-4 border-t flex gap-2 bg-background/80 backdrop-blur shrink-0">
        <Input
          placeholder="Type a message..."
          value={content}
          onChange={(e) => handleTyping(e.target.value)}
          onKeyDown={handleKeyDown}
          className="flex-1 rounded-full bg-muted/50 border-transparent focus-visible:ring-1"
          autoComplete="off"
        />
        <Button
          type="submit"
          size="icon"
          disabled={!content.trim()}
          className="rounded-full shrink-0 h-10 w-10"
        >
          <Send className="h-4 w-4" />
        </Button>
      </form>
    </div>
  );
}
