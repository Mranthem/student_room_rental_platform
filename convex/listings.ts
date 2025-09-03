import { v } from "convex/values";
import { query, mutation } from "./_generated/server";
import { getAuthUserId } from "@convex-dev/auth/server";

// Get all active listings
export const getListings = query({
  args: {
    city: v.optional(v.string()),
    university: v.optional(v.string()),
    maxPrice: v.optional(v.number()),
    roomType: v.optional(v.union(v.literal("private"), v.literal("shared"), v.literal("studio"))),
  },
  handler: async (ctx, args) => {
    let query = ctx.db.query("listings").withIndex("by_active", (q) => q.eq("isActive", true));

    const listings = await query.collect();

    // Filter results based on criteria
    let filteredListings = listings;

    if (args.city) {
      filteredListings = filteredListings.filter(listing => 
        listing.city.toLowerCase().includes(args.city!.toLowerCase())
      );
    }

    if (args.university) {
      filteredListings = filteredListings.filter(listing => 
        listing.university.toLowerCase().includes(args.university!.toLowerCase())
      );
    }

    if (args.maxPrice) {
      filteredListings = filteredListings.filter(listing => listing.price <= args.maxPrice!);
    }

    if (args.roomType) {
      filteredListings = filteredListings.filter(listing => listing.roomType === args.roomType);
    }

    // Get host information for each listing
    const listingsWithHosts = await Promise.all(
      filteredListings.map(async (listing) => {
        const host = await ctx.db.get(listing.hostId);
        return {
          ...listing,
          host: host ? {
            firstName: host.firstName,
            lastName: host.lastName,
            university: host.university,
            isVerified: host.isVerified,
          } : null,
        };
      })
    );

    return listingsWithHosts;
  },
});

// Get single listing with details
export const getListing = query({
  args: { listingId: v.id("listings") },
  handler: async (ctx, args) => {
    const listing = await ctx.db.get(args.listingId);
    if (!listing) return null;

    const host = await ctx.db.get(listing.hostId);
    
    // Get reviews for this listing
    const reviews = await ctx.db
      .query("reviews")
      .withIndex("by_listing", (q) => q.eq("listingId", args.listingId))
      .filter((q) => q.eq(q.field("isPublic"), true))
      .collect();

    const reviewsWithReviewers = await Promise.all(
      reviews.map(async (review) => {
        const reviewer = await ctx.db.get(review.reviewerId);
        return {
          ...review,
          reviewer: reviewer ? {
            firstName: reviewer.firstName,
            lastName: reviewer.lastName,
          } : null,
        };
      })
    );

    return {
      ...listing,
      host: host ? {
        firstName: host.firstName,
        lastName: host.lastName,
        university: host.university,
        isVerified: host.isVerified,
        bio: host.bio,
      } : null,
      reviews: reviewsWithReviewers,
      averageRating: reviews.length > 0 
        ? reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length 
        : 0,
    };
  },
});

// Create new listing
export const createListing = mutation({
  args: {
    title: v.string(),
    description: v.string(),
    address: v.string(),
    city: v.string(),
    university: v.string(),
    price: v.number(),
    deposit: v.number(),
    roomType: v.union(v.literal("private"), v.literal("shared"), v.literal("studio")),
    amenities: v.array(v.string()),
    availableFrom: v.number(),
    availableTo: v.optional(v.number()),
    maxOccupancy: v.number(),
    rules: v.optional(v.string()),
    utilities: v.object({
      wifi: v.boolean(),
      electricity: v.boolean(),
      water: v.boolean(),
      heating: v.boolean(),
    }),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    const profile = await ctx.db
      .query("profiles")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .unique();

    if (!profile) throw new Error("Profile not found");

    const listingId = await ctx.db.insert("listings", {
      hostId: profile._id,
      title: args.title,
      description: args.description,
      address: args.address,
      city: args.city,
      university: args.university,
      price: args.price,
      deposit: args.deposit,
      roomType: args.roomType,
      amenities: args.amenities,
      images: [], // Will be updated separately
      isActive: true,
      availableFrom: args.availableFrom,
      availableTo: args.availableTo,
      maxOccupancy: args.maxOccupancy,
      rules: args.rules,
      utilities: args.utilities,
    });

    return listingId;
  },
});

// Get user's listings
export const getMyListings = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return [];

    const profile = await ctx.db
      .query("profiles")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .unique();

    if (!profile) return [];

    return await ctx.db
      .query("listings")
      .withIndex("by_host", (q) => q.eq("hostId", profile._id))
      .collect();
  },
});

// Update listing
export const updateListing = mutation({
  args: {
    listingId: v.id("listings"),
    title: v.optional(v.string()),
    description: v.optional(v.string()),
    price: v.optional(v.number()),
    deposit: v.optional(v.number()),
    isActive: v.optional(v.boolean()),
    amenities: v.optional(v.array(v.string())),
    rules: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    const listing = await ctx.db.get(args.listingId);
    if (!listing) throw new Error("Listing not found");

    const profile = await ctx.db
      .query("profiles")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .unique();

    if (!profile || listing.hostId !== profile._id) {
      throw new Error("Not authorized to update this listing");
    }

    const updates: any = {};
    if (args.title !== undefined) updates.title = args.title;
    if (args.description !== undefined) updates.description = args.description;
    if (args.price !== undefined) updates.price = args.price;
    if (args.deposit !== undefined) updates.deposit = args.deposit;
    if (args.isActive !== undefined) updates.isActive = args.isActive;
    if (args.amenities !== undefined) updates.amenities = args.amenities;
    if (args.rules !== undefined) updates.rules = args.rules;

    await ctx.db.patch(args.listingId, updates);
    return args.listingId;
  },
});
