import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

export const getOrCreateConversation = mutation({
  args: { participantId: v.id("users") },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Unauthorized");

    const currentUser = await ctx.db
      .query("users")
      .withIndex("by_clerkId", (q) => q.eq("clerkId", identity.subject))
      .unique();

    if (!currentUser) throw new Error("User not found");

    const existingMember = await ctx.db
      .query("conversationMembers")
      .withIndex("by_user", (q) => q.eq("userId", currentUser._id))
      .collect();

    for (const member of existingMember) {
      const otherMember = await ctx.db
        .query("conversationMembers")
        .withIndex("by_conversation_and_user", (q) =>
          q.eq("conversationId", member.conversationId).eq("userId", args.participantId)
        )
        .unique();

      if (otherMember) {
        const conversation = await ctx.db.get(member.conversationId);
        if (conversation && !conversation.isGroup) {
          return member.conversationId;
        }
      }
    }

    const conversationId = await ctx.db.insert("conversations", {
      isGroup: false,
      createdBy: currentUser._id,
      createdAt: Date.now(),
    });

    await ctx.db.insert("conversationMembers", {
      conversationId,
      userId: currentUser._id,
      lastReadAt: Date.now(),
    });

    await ctx.db.insert("conversationMembers", {
      conversationId,
      userId: args.participantId,
      lastReadAt: Date.now(),
    });

    return conversationId;
  },
});

export const createGroupConversation = mutation({
  args: {
    name: v.string(),
    memberIds: v.array(v.id("users")),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Unauthorized");

    const currentUser = await ctx.db
      .query("users")
      .withIndex("by_clerkId", (q) => q.eq("clerkId", identity.subject))
      .unique();

    if (!currentUser) throw new Error("User not found");

    const conversationId = await ctx.db.insert("conversations", {
      isGroup: true,
      name: args.name,
      createdBy: currentUser._id,
      createdAt: Date.now(),
    });

    // Add creator
    await ctx.db.insert("conversationMembers", {
      conversationId,
      userId: currentUser._id,
      lastReadAt: Date.now(),
    });

    // Add other members (deduplicate)
    const uniqueIds = [...new Set(args.memberIds.filter((id) => id !== currentUser._id))];
    for (const memberId of uniqueIds) {
      await ctx.db.insert("conversationMembers", {
        conversationId,
        userId: memberId,
        lastReadAt: Date.now(),
      });
    }

    return conversationId;
  },
});

export const getConversationDetails = query({
  args: { conversationId: v.id("conversations") },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return null;

    const currentUser = await ctx.db
      .query("users")
      .withIndex("by_clerkId", (q) => q.eq("clerkId", identity.subject))
      .unique();

    if (!currentUser) return null;

    const conv = await ctx.db.get(args.conversationId);
    if (!conv) return null;

    const allMembers = await ctx.db
      .query("conversationMembers")
      .withIndex("by_conversation", (q) => q.eq("conversationId", args.conversationId))
      .collect();

    const memberUsers = await Promise.all(allMembers.map((m) => ctx.db.get(m.userId)));

    const otherMember = allMembers.find((m) => m.userId !== currentUser._id);
    const otherUser = otherMember ? await ctx.db.get(otherMember.userId) : null;

    const now = Date.now();
    const isOnline =
      otherUser?.online === true && (otherUser?.lastSeen ?? 0) > now - 30000;
    const otherUserWithPresence = otherUser
      ? { ...otherUser, online: isOnline }
      : null;

    return {
      ...conv,
      otherUser: otherUserWithPresence,
      members: memberUsers.filter(Boolean),
      memberCount: allMembers.length,
    };
  },
});
