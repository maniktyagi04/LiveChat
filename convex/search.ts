import { v } from "convex/values";
import { query } from "./_generated/server";

export const searchUsers = query({
  args: {
    searchTerm: v.string(),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      return [];
    }

    const currentClerkId = identity.subject;

    // Fetch all users except the current one
    const users = await ctx.db
      .query("users")
      .withIndex("by_name")
      .order("asc")
      .collect();

    const now = Date.now();
    return users
      .filter((user) => user.clerkId !== currentClerkId)
      .filter((user) =>
        user.name.toLowerCase().includes(args.searchTerm.toLowerCase())
      )
      .map((user) => ({
        ...user,
        // Dual-lock: must have online:true AND a recent heartbeat
        online: user.online === true && user.lastSeen > now - 30000,
      }));
  },
});
