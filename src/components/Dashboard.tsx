import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";

export function Dashboard() {
  const profile = useQuery(api.profiles.getCurrentProfile);
  const myListings = useQuery(api.listings.getMyListings);
  const myBookings = useQuery(api.bookings.getMyBookings);
  const bookingRequests = useQuery(api.bookings.getBookingRequests);

  if (!profile) return null;

  const activeListings = myListings?.filter(listing => listing.isActive) || [];
  const pendingBookings = myBookings?.filter(booking => booking.status === "pending") || [];
  const pendingRequests = bookingRequests?.filter(booking => booking.status === "pending") || [];

  return (
    <div className="space-y-8">
      {/* Welcome Section */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg p-8 text-white">
        <h1 className="text-3xl font-bold mb-2">
          Welcome back, {profile.firstName}! 👋
        </h1>
        <p className="text-blue-100 mb-4">
          {profile.university} • {profile.rewardPoints} reward points
        </p>
        <div className="flex items-center gap-4">
          <div className="bg-white/20 rounded-lg px-4 py-2">
            <span className="text-sm">Your referral code:</span>
            <div className="font-mono font-bold text-lg">{profile.referralCode}</div>
          </div>
          {profile.isVerified ? (
            <div className="flex items-center gap-2 bg-green-500/20 rounded-lg px-3 py-2">
              <span className="text-green-200">✓</span>
              <span className="text-sm">Verified Student</span>
            </div>
          ) : (
            <div className="flex items-center gap-2 bg-yellow-500/20 rounded-lg px-3 py-2">
              <span className="text-yellow-200">⚠</span>
              <span className="text-sm">Pending Verification</span>
            </div>
          )}
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white rounded-lg p-6 border shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Active Listings</p>
              <p className="text-2xl font-bold text-gray-900">{activeListings.length}</p>
            </div>
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
              🏠
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg p-6 border shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Pending Bookings</p>
              <p className="text-2xl font-bold text-gray-900">{pendingBookings.length}</p>
            </div>
            <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center">
              📅
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg p-6 border shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Booking Requests</p>
              <p className="text-2xl font-bold text-gray-900">{pendingRequests.length}</p>
            </div>
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
              📨
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg p-6 border shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Reward Points</p>
              <p className="text-2xl font-bold text-gray-900">{profile.rewardPoints}</p>
            </div>
            <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
              🎁
            </div>
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Recent Listings */}
        <div className="bg-white rounded-lg border shadow-sm">
          <div className="p-6 border-b">
            <h3 className="text-lg font-semibold text-gray-900">Your Recent Listings</h3>
          </div>
          <div className="p-6">
            {activeListings.length > 0 ? (
              <div className="space-y-4">
                {activeListings.slice(0, 3).map((listing) => (
                  <div key={listing._id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                    <div>
                      <h4 className="font-medium text-gray-900">{listing.title}</h4>
                      <p className="text-sm text-gray-600">{listing.city} • ${listing.price}/month</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium text-green-600">Active</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <p className="text-gray-500">No listings yet</p>
                <p className="text-sm text-gray-400">Create your first listing to get started</p>
              </div>
            )}
          </div>
        </div>

        {/* Recent Booking Requests */}
        <div className="bg-white rounded-lg border shadow-sm">
          <div className="p-6 border-b">
            <h3 className="text-lg font-semibold text-gray-900">Recent Booking Requests</h3>
          </div>
          <div className="p-6">
            {pendingRequests.length > 0 ? (
              <div className="space-y-4">
                {pendingRequests.slice(0, 3).map((booking) => (
                  <div key={booking._id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                    <div>
                      <h4 className="font-medium text-gray-900">
                        {booking.guest?.firstName} {booking.guest?.lastName}
                      </h4>
                      <p className="text-sm text-gray-600">
                        {booking.listing?.title} • ${booking.totalAmount}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium text-yellow-600">Pending</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <p className="text-gray-500">No booking requests</p>
                <p className="text-sm text-gray-400">Requests will appear here when students are interested</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
