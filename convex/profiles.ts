import { v } from "convex/values";
import { query, mutation } from "./_generated/server";
import { getAuthUserId } from "@convex-dev/auth/server";

// Get current user's profile
export const getCurrentProfile = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return null;

    const profile = await ctx.db
      .query("profiles")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .unique();

    return profile;
  },
});

// Create or update user profile
export const createProfile = mutation({
  args: {
    firstName: v.string(),
    lastName: v.string(),
    university: v.string(),
    studentId: v.optional(v.string()),
    phone: v.optional(v.string()),
    bio: v.optional(v.string()),
    referralCode: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    // Check if profile already exists
    const existingProfile = await ctx.db
      .query("profiles")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .unique();

    if (existingProfile) {
      throw new Error("Profile already exists");
    }

    // Generate unique referral code
    const userReferralCode = `STU${Math.random().toString(36).substring(2, 8).toUpperCase()}`;

    // Handle referral if provided
    let referredBy = undefined;
    let rewardPoints = 0;

    if (args.referralCode) {
      const referrer = await ctx.db
        .query("profiles")
        .withIndex("by_referral_code", (q) => q.eq("referralCode", args.referralCode!))
        .unique();

      if (referrer) {
        referredBy = referrer._id;
        rewardPoints = 50; // Welcome bonus for using referral
      }
    }

    const profileId = await ctx.db.insert("profiles", {
      userId,
      firstName: args.firstName,
      lastName: args.lastName,
      university: args.university,
      studentId: args.studentId,
      isVerified: false,
      phone: args.phone,
      bio: args.bio,
      referralCode: userReferralCode,
      referredBy,
      rewardPoints,
    });

    // Create referral record if applicable
    if (referredBy) {
      await ctx.db.insert("referrals", {
        referrerId: referredBy,
        refereeId: profileId,
        status: "pending",
        rewardAmount: 100, // Reward for referrer
      });
    }

    return profileId;
  },
});

// Update profile
export const updateProfile = mutation({
  args: {
    firstName: v.optional(v.string()),
    lastName: v.optional(v.string()),
    university: v.optional(v.string()),
    studentId: v.optional(v.string()),
    phone: v.optional(v.string()),
    bio: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    const profile = await ctx.db
      .query("profiles")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .unique();

    if (!profile) throw new Error("Profile not found");

    const updates: any = {};
    if (args.firstName !== undefined) updates.firstName = args.firstName;
    if (args.lastName !== undefined) updates.lastName = args.lastName;
    if (args.university !== undefined) updates.university = args.university;
    if (args.studentId !== undefined) updates.studentId = args.studentId;
    if (args.phone !== undefined) updates.phone = args.phone;
    if (args.bio !== undefined) updates.bio = args.bio;

    await ctx.db.patch(profile._id, updates);
    return profile._id;
  },
});

// Get profile by ID
export const getProfile = query({
  args: { profileId: v.id("profiles") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.profileId);
  },
});
