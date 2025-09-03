import { useQuery, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { toast } from "sonner";

export function BookingManager() {
  const myBookings = useQuery(api.bookings.getMyBookings);
  const bookingRequests = useQuery(api.bookings.getBookingRequests);
  const updateBookingStatus = useMutation(api.bookings.updateBookingStatus);

  const handleStatusUpdate = async (bookingId: string, status: "approved" | "rejected" | "cancelled") => {
    try {
      await updateBookingStatus({
        bookingId: bookingId as any,
        status,
      });
      toast.success(`Booking ${status} successfully`);
    } catch (error) {
      toast.error(`Failed to ${status} booking`);
      console.error(error);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending": return "bg-yellow-100 text-yellow-800";
      case "approved": return "bg-green-100 text-green-800";
      case "rejected": return "bg-red-100 text-red-800";
      case "cancelled": return "bg-gray-100 text-gray-800";
      case "completed": return "bg-blue-100 text-blue-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  return (
    <div className="space-y-8">
      <h2 className="text-2xl font-bold text-gray-900">Booking Management</h2>

      {/* My Booking Requests */}
      <div className="bg-white rounded-lg border shadow-sm">
        <div className="p-6 border-b">
          <h3 className="text-lg font-semibold text-gray-900">My Booking Requests</h3>
          <p className="text-gray-600">Rooms you've requested to book</p>
        </div>
        <div className="p-6">
          {myBookings && myBookings.length > 0 ? (
            <div className="space-y-4">
              {myBookings.map((booking) => (
                <div key={booking._id} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <h4 className="font-semibold text-gray-900">{booking.listing?.title}</h4>
                      <p className="text-sm text-gray-600">
                        Host: {booking.host?.firstName} {booking.host?.lastName}
                      </p>
                    </div>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(booking.status)}`}>
                      {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
                    </span>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-gray-600 mb-3">
                    <div>
                      <span className="font-medium">Check-in:</span> {new Date(booking.startDate).toLocaleDateString()}
                    </div>
                    <div>
                      <span className="font-medium">Check-out:</span> {new Date(booking.endDate).toLocaleDateString()}
                    </div>
                    <div>
                      <span className="font-medium">Total:</span> ${booking.totalAmount}
                    </div>
                  </div>

                  {booking.message && (
                    <div className="bg-gray-50 rounded p-3 mb-3">
                      <p className="text-sm text-gray-700">{booking.message}</p>
                    </div>
                  )}

                  {booking.status === "pending" && (
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleStatusUpdate(booking._id, "cancelled")}
                        className="px-3 py-1 text-sm border border-gray-300 text-gray-700 rounded hover:bg-gray-50 transition-colors"
                      >
                        Cancel Request
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <p className="text-gray-500">No booking requests yet</p>
              <p className="text-sm text-gray-400">Browse rooms to make your first booking request</p>
            </div>
          )}
        </div>
      </div>

      {/* Incoming Booking Requests */}
      <div className="bg-white rounded-lg border shadow-sm">
        <div className="p-6 border-b">
          <h3 className="text-lg font-semibold text-gray-900">Incoming Requests</h3>
          <p className="text-gray-600">Students who want to book your rooms</p>
        </div>
        <div className="p-6">
          {bookingRequests && bookingRequests.length > 0 ? (
            <div className="space-y-4">
              {bookingRequests.map((booking) => (
                <div key={booking._id} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <h4 className="font-semibold text-gray-900">{booking.listing?.title}</h4>
                      <p className="text-sm text-gray-600">
                        Guest: {booking.guest?.firstName} {booking.guest?.lastName}
                      </p>
                      <p className="text-xs text-gray-500">
                        {booking.guest?.university} • {booking.guest?.isVerified ? "✓ Verified" : "Unverified"}
                      </p>
                    </div>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(booking.status)}`}>
                      {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
                    </span>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-gray-600 mb-3">
                    <div>
                      <span className="font-medium">Check-in:</span> {new Date(booking.startDate).toLocaleDateString()}
                    </div>
                    <div>
                      <span className="font-medium">Check-out:</span> {new Date(booking.endDate).toLocaleDateString()}
                    </div>
                    <div>
                      <span className="font-medium">Total:</span> ${booking.totalAmount}
                    </div>
                  </div>

                  {booking.message && (
                    <div className="bg-blue-50 rounded p-3 mb-3">
                      <p className="text-sm text-gray-700">{booking.message}</p>
                    </div>
                  )}

                  {booking.status === "pending" && (
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleStatusUpdate(booking._id, "approved")}
                        className="px-4 py-2 bg-green-600 text-white text-sm rounded hover:bg-green-700 transition-colors"
                      >
                        Approve
                      </button>
                      <button
                        onClick={() => handleStatusUpdate(booking._id, "rejected")}
                        className="px-4 py-2 border border-gray-300 text-gray-700 text-sm rounded hover:bg-gray-50 transition-colors"
                      >
                        Reject
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <p className="text-gray-500">No booking requests yet</p>
              <p className="text-sm text-gray-400">Requests will appear here when students are interested in your listings</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
