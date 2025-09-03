import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";
import { authTables } from "@convex-dev/auth/server";

const applicationTables = {
  // Extended user profiles for students
  profiles: defineTable({
    userId: v.id("users"),
    firstName: v.string(),
    lastName: v.string(),
    university: v.string(),
    studentId: v.optional(v.string()),
    isVerified: v.boolean(),
    phone: v.optional(v.string()),
    bio: v.optional(v.string()),
    profileImage: v.optional(v.id("_storage")),
    referralCode: v.string(),
    referredBy: v.optional(v.id("profiles")),
    rewardPoints: v.number(),
  })
    .index("by_user", ["userId"])
    .index("by_referral_code", ["referralCode"]),

  // Room listings
  listings: defineTable({
    hostId: v.id("profiles"),
    title: v.string(),
    description: v.string(),
    address: v.string(),
    city: v.string(),
    university: v.string(), // Associated university
    price: v.number(), // Monthly rent
    deposit: v.number(),
    roomType: v.union(v.literal("private"), v.literal("shared"), v.literal("studio")),
    amenities: v.array(v.string()),
    images: v.array(v.id("_storage")),
    isActive: v.boolean(),
    availableFrom: v.number(), // timestamp
    availableTo: v.optional(v.number()), // timestamp
    maxOccupancy: v.number(),
    rules: v.optional(v.string()),
    utilities: v.object({
      wifi: v.boolean(),
      electricity: v.boolean(),
      water: v.boolean(),
      heating: v.boolean(),
    }),
  })
    .index("by_host", ["hostId"])
    .index("by_city", ["city"])
    .index("by_university", ["university"])
    .index("by_active", ["isActive"]),

  // Booking requests and confirmations
  bookings: defineTable({
    listingId: v.id("listings"),
    guestId: v.id("profiles"),
    hostId: v.id("profiles"),
    startDate: v.number(), // timestamp
    endDate: v.number(), // timestamp
    totalAmount: v.number(),
    status: v.union(
      v.literal("pending"),
      v.literal("approved"),
      v.literal("rejected"),
      v.literal("cancelled"),
      v.literal("completed")
    ),
    message: v.optional(v.string()),
    createdAt: v.number(),
  })
    .index("by_listing", ["listingId"])
    .index("by_guest", ["guestId"])
    .index("by_host", ["hostId"])
    .index("by_status", ["status"]),

  // Reviews and ratings
  reviews: defineTable({
    bookingId: v.id("bookings"),
    listingId: v.id("listings"),
    reviewerId: v.id("profiles"),
    revieweeId: v.id("profiles"), // Host or guest being reviewed
    rating: v.number(), // 1-5 stars
    comment: v.string(),
    reviewType: v.union(v.literal("guest_to_host"), v.literal("host_to_guest")),
    isPublic: v.boolean(),
  })
    .index("by_listing", ["listingId"])
    .index("by_reviewee", ["revieweeId"])
    .index("by_booking", ["bookingId"]),

  // Messages between users
  messages: defineTable({
    senderId: v.id("profiles"),
    receiverId: v.id("profiles"),
    listingId: v.optional(v.id("listings")),
    bookingId: v.optional(v.id("bookings")),
    content: v.string(),
    isRead: v.boolean(),
  })
    .index("by_sender", ["senderId"])
    .index("by_receiver", ["receiverId"])
    .index("by_listing", ["listingId"])
    .index("by_booking", ["bookingId"]),

  // Referral tracking
  referrals: defineTable({
    referrerId: v.id("profiles"),
    refereeId: v.id("profiles"),
    status: v.union(v.literal("pending"), v.literal("completed")),
    rewardAmount: v.number(),
    completedAt: v.optional(v.number()),
  })
    .index("by_referrer", ["referrerId"])
    .index("by_referee", ["refereeId"]),
};

export default defineSchema({
  ...authTables,
  ...applicationTables,
});
