import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

export const sendMessage = mutation({
  args: {
    conversationId: v.id("conversations"),
    content: v.string(),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Unauthorized");

    const user = await ctx.db
      .query("users")
      .withIndex("by_clerkId", (q) => q.eq("clerkId", identity.subject))
      .unique();

    if (!user) throw new Error("User not found");

    // Clear typing status on send
    const member = await ctx.db
      .query("conversationMembers")
      .withIndex("by_conversation_and_user", (q) =>
        q.eq("conversationId", args.conversationId).eq("userId", user._id)
      )
      .unique();
    if (member) {
      await ctx.db.patch(member._id, { isTyping: false });
    }

    const messageId = await ctx.db.insert("messages", {
      conversationId: args.conversationId,
      senderId: user._id,
      content: args.content,
      createdAt: Date.now(),
      deleted: false,
    });

    // Mark messages as read for sender
    if (member) {
      await ctx.db.patch(member._id, { lastReadAt: Date.now() });
    }

    return messageId;
  },
});

export const deleteMessage = mutation({
  args: { messageId: v.id("messages") },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Unauthorized");

    const user = await ctx.db
      .query("users")
      .withIndex("by_clerkId", (q) => q.eq("clerkId", identity.subject))
      .unique();

    if (!user) throw new Error("User not found");

    const message = await ctx.db.get(args.messageId);
    if (!message) throw new Error("Message not found");
    if (message.senderId !== user._id) throw new Error("Not your message");

    await ctx.db.patch(args.messageId, { deleted: true });
  },
});

export const markAsRead = mutation({
  args: { conversationId: v.id("conversations") },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return;

    const user = await ctx.db
      .query("users")
      .withIndex("by_clerkId", (q) => q.eq("clerkId", identity.subject))
      .unique();

    if (!user) return;

    const member = await ctx.db
      .query("conversationMembers")
      .withIndex("by_conversation_and_user", (q) =>
        q.eq("conversationId", args.conversationId).eq("userId", user._id)
      )
      .unique();

    if (member) {
      await ctx.db.patch(member._id, { lastReadAt: Date.now() });
    }
  },
});

export const getMessages = query({
  args: { conversationId: v.id("conversations") },
  handler: async (ctx, args) => {
    const messages = await ctx.db
      .query("messages")
      .withIndex("by_conversation", (q) => q.eq("conversationId", args.conversationId))
      .order("asc")
      .collect();

    return Promise.all(
      messages.map(async (message) => {
        const sender = await ctx.db.get(message.senderId);
        const reactions = await ctx.db
          .query("messageReactions")
          .withIndex("by_message", (q) => q.eq("messageId", message._id))
          .collect();

        // Group reactions by emoji and return as an array
        const reactionMap: Record<string, { emoji: string; count: number; users: string[] }> = {};
        for (const r of reactions) {
          const u = await ctx.db.get(r.userId);
          if (!reactionMap[r.emoji]) {
            reactionMap[r.emoji] = { emoji: r.emoji, count: 0, users: [] };
          }
          reactionMap[r.emoji].count++;
          reactionMap[r.emoji].users.push(u?.name ?? "");
        }

        return {
          ...message,
          clerkId: sender?.clerkId,
          senderName: sender?.name,
          senderImage: sender?.image,
          reactions: Object.values(reactionMap),
        };
      })
    );
  },
});

export const getConversationsWithLastMessage = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return [];

    const user = await ctx.db
      .query("users")
      .withIndex("by_clerkId", (q) => q.eq("clerkId", identity.subject))
      .unique();

    if (!user) return [];

    const members = await ctx.db
      .query("conversationMembers")
      .withIndex("by_user", (q) => q.eq("userId", user._id))
      .collect();

    const conversations = [];

    for (const member of members) {
      const conv = await ctx.db.get(member.conversationId);
      if (!conv) continue;

      const lastMessage = await ctx.db
        .query("messages")
        .withIndex("by_conversation", (q) => q.eq("conversationId", member.conversationId))
        .order("desc")
        .first();

      const allMembers = await ctx.db
        .query("conversationMembers")
        .withIndex("by_conversation", (q) => q.eq("conversationId", member.conversationId))
        .collect();

      const otherMember = allMembers.find((m) => m.userId !== user._id);
      const otherUserRaw = otherMember ? await ctx.db.get(otherMember.userId) : null;

      // Dual-lock: user must explicitly be online AND have a recent heartbeat (30s window)
      // This handles both forced app closes (stale lastSeen) and sign-outs (online:false)
      const now = Date.now();
      const isOnline =
        otherUserRaw?.online === true && (otherUserRaw?.lastSeen ?? 0) > now - 30000;
      const otherUser = otherUserRaw
        ? { ...otherUserRaw, online: isOnline }
        : null;

      // Count unread messages: messages after lastReadAt, not sent by current user
      const allMessagesInConv = await ctx.db
        .query("messages")
        .withIndex("by_conversation", (q) => q.eq("conversationId", member.conversationId))
        .collect();

      const unreadCount = allMessagesInConv.filter(
        (m) => m.senderId !== user._id && m.createdAt > (member.lastReadAt ?? 0)
      ).length;

      // For group chats, get all member names
      let groupMembers: string[] = [];
      if (conv.isGroup) {
        const memberUsers = await Promise.all(allMembers.map((m) => ctx.db.get(m.userId)));
        groupMembers = memberUsers.filter(Boolean).map((u) => u!.name);
      }

      conversations.push({
        ...conv,
        lastMessage,
        otherUser,
        unreadCount,
        groupMembers,
        memberCount: allMembers.length,
      });
    }

    return conversations.sort((a, b) => {
      const timeA = a.lastMessage?.createdAt ?? a.createdAt;
      const timeB = b.lastMessage?.createdAt ?? b.createdAt;
      return timeB - timeA;
    });
  },
});
