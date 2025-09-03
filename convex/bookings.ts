import { v } from "convex/values";
import { query, mutation } from "./_generated/server";
import { getAuthUserId } from "@convex-dev/auth/server";

// Create booking request
export const createBooking = mutation({
  args: {
    listingId: v.id("listings"),
    startDate: v.number(),
    endDate: v.number(),
    message: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    const profile = await ctx.db
      .query("profiles")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .unique();

    if (!profile) throw new Error("Profile not found");

    const listing = await ctx.db.get(args.listingId);
    if (!listing) throw new Error("Listing not found");

    // Calculate total amount (monthly rent * months)
    const months = Math.ceil((args.endDate - args.startDate) / (30 * 24 * 60 * 60 * 1000));
    const totalAmount = listing.price * months + listing.deposit;

    const bookingId = await ctx.db.insert("bookings", {
      listingId: args.listingId,
      guestId: profile._id,
      hostId: listing.hostId,
      startDate: args.startDate,
      endDate: args.endDate,
      totalAmount,
      status: "pending",
      message: args.message,
      createdAt: Date.now(),
    });

    return bookingId;
  },
});

// Get user's bookings (as guest)
export const getMyBookings = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return [];

    const profile = await ctx.db
      .query("profiles")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .unique();

    if (!profile) return [];

    const bookings = await ctx.db
      .query("bookings")
      .withIndex("by_guest", (q) => q.eq("guestId", profile._id))
      .collect();

    // Get listing details for each booking
    const bookingsWithDetails = await Promise.all(
      bookings.map(async (booking) => {
        const listing = await ctx.db.get(booking.listingId);
        const host = await ctx.db.get(booking.hostId);
        return {
          ...booking,
          listing,
          host: host ? {
            firstName: host.firstName,
            lastName: host.lastName,
          } : null,
        };
      })
    );

    return bookingsWithDetails;
  },
});

// Get booking requests for host
export const getBookingRequests = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return [];

    const profile = await ctx.db
      .query("profiles")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .unique();

    if (!profile) return [];

    const bookings = await ctx.db
      .query("bookings")
      .withIndex("by_host", (q) => q.eq("hostId", profile._id))
      .collect();

    // Get guest and listing details
    const bookingsWithDetails = await Promise.all(
      bookings.map(async (booking) => {
        const listing = await ctx.db.get(booking.listingId);
        const guest = await ctx.db.get(booking.guestId);
        return {
          ...booking,
          listing,
          guest: guest ? {
            firstName: guest.firstName,
            lastName: guest.lastName,
            university: guest.university,
            isVerified: guest.isVerified,
          } : null,
        };
      })
    );

    return bookingsWithDetails;
  },
});

// Update booking status
export const updateBookingStatus = mutation({
  args: {
    bookingId: v.id("bookings"),
    status: v.union(
      v.literal("approved"),
      v.literal("rejected"),
      v.literal("cancelled")
    ),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    const booking = await ctx.db.get(args.bookingId);
    if (!booking) throw new Error("Booking not found");

    const profile = await ctx.db
      .query("profiles")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .unique();

    if (!profile) throw new Error("Profile not found");

    // Check if user is authorized (host or guest)
    if (booking.hostId !== profile._id && booking.guestId !== profile._id) {
      throw new Error("Not authorized to update this booking");
    }

    await ctx.db.patch(args.bookingId, { status: args.status });
    return args.bookingId;
  },
});
