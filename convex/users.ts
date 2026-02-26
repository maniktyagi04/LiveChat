import { v } from "convex/values";
import { mutation, query, internalMutation } from "./_generated/server";

export const storeUser = mutation({
  args: {
    name: v.string(),
    email: v.string(),
    image: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Called storeUser without authentication");

    const user = await ctx.db
      .query("users")
      .withIndex("by_clerkId", (q) => q.eq("clerkId", identity.subject))
      .unique();

    if (user !== null) {
      if (user.name !== args.name || user.image !== args.image) {
        await ctx.db.patch(user._id, { name: args.name, image: args.image });
      }
      // Update online status
      await ctx.db.patch(user._id, { online: true, lastSeen: Date.now() });
      return user._id;
    }

    return await ctx.db.insert("users", {
      clerkId: identity.subject,
      name: args.name,
      email: args.email,
      image: args.image,
      lastSeen: Date.now(),
      online: true,
    });
  },
});

export const updatePresence = mutation({
  args: { online: v.boolean() },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return;

    const user = await ctx.db
      .query("users")
      .withIndex("by_clerkId", (q) => q.eq("clerkId", identity.subject))
      .unique();

    if (user) {
      if (args.online) {
        // Heartbeat: mark online and touch lastSeen
        await ctx.db.patch(user._id, { online: true, lastSeen: Date.now() });
      } else {
        // Explicit offline: clear both flags so the user shows offline immediately
        await ctx.db.patch(user._id, { online: false, lastSeen: 0 });
      }
    }
  },
});

export const getCurrentUser = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return null;

    return await ctx.db
      .query("users")
      .withIndex("by_clerkId", (q) => q.eq("clerkId", identity.subject))
      .unique();
  },
});

// Internal mutation called by webhook/http actions — no auth needed
export const upsertFromClerk = internalMutation({
  args: {
    clerkId: v.string(),
    name: v.string(),
    email: v.string(),
    image: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query("users")
      .withIndex("by_clerkId", (q) => q.eq("clerkId", args.clerkId))
      .unique();

    if (existing) {
      await ctx.db.patch(existing._id, {
        name: args.name,
        image: args.image,
        online: true,
        lastSeen: Date.now(),
      });
      return existing._id;
    }

    return await ctx.db.insert("users", {
      clerkId: args.clerkId,
      name: args.name,
      email: args.email,
      image: args.image,
      lastSeen: Date.now(),
      online: true,
    });
  },
});
