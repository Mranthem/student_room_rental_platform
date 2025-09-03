import { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { toast } from "sonner";

export function ListingBrowser() {
  const [filters, setFilters] = useState({
    city: "",
    university: "",
    maxPrice: "",
    roomType: "" as "" | "private" | "shared" | "studio",
  });

  const listings = useQuery(api.listings.getListings, {
    city: filters.city || undefined,
    university: filters.university || undefined,
    maxPrice: filters.maxPrice ? parseInt(filters.maxPrice) : undefined,
    roomType: filters.roomType || undefined,
  });

  const createBooking = useMutation(api.bookings.createBooking);
  const [selectedListing, setSelectedListing] = useState<string | null>(null);
  const [bookingData, setBookingData] = useState({
    startDate: "",
    endDate: "",
    message: "",
  });

  const handleBookingRequest = async (listingId: string) => {
    if (!bookingData.startDate || !bookingData.endDate) {
      toast.error("Please select start and end dates");
      return;
    }

    try {
      await createBooking({
        listingId: listingId as any,
        startDate: new Date(bookingData.startDate).getTime(),
        endDate: new Date(bookingData.endDate).getTime(),
        message: bookingData.message || undefined,
      });
      toast.success("Booking request sent!");
      setSelectedListing(null);
      setBookingData({ startDate: "", endDate: "", message: "" });
    } catch (error) {
      toast.error("Failed to send booking request");
      console.error(error);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-lg border shadow-sm p-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Find Your Perfect Room</h2>
        
        {/* Filters */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <input
            type="text"
            placeholder="City"
            value={filters.city}
            onChange={(e) => setFilters({ ...filters, city: e.target.value })}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
          <input
            type="text"
            placeholder="University"
            value={filters.university}
            onChange={(e) => setFilters({ ...filters, university: e.target.value })}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
          <input
            type="number"
            placeholder="Max Price"
            value={filters.maxPrice}
            onChange={(e) => setFilters({ ...filters, maxPrice: e.target.value })}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
          <select
            value={filters.roomType}
            onChange={(e) => setFilters({ ...filters, roomType: e.target.value as any })}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="">All Room Types</option>
            <option value="private">Private Room</option>
            <option value="shared">Shared Room</option>
            <option value="studio">Studio</option>
          </select>
        </div>
      </div>

      {/* Listings Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {listings?.map((listing) => (
          <div key={listing._id} className="bg-white rounded-lg border shadow-sm overflow-hidden">
            <div className="h-48 bg-gray-200 flex items-center justify-center">
              <span className="text-gray-400">📷 Photo</span>
            </div>
            
            <div className="p-6">
              <div className="flex items-start justify-between mb-3">
                <h3 className="text-lg font-semibold text-gray-900">{listing.title}</h3>
                {listing.host?.isVerified && (
                  <span className="bg-green-100 text-green-800 text-xs px-2 py-1 rounded-full">
                    ✓ Verified
                  </span>
                )}
              </div>
              
              <p className="text-gray-600 text-sm mb-3 line-clamp-2">{listing.description}</p>
              
              <div className="space-y-2 mb-4">
                <div className="flex items-center text-sm text-gray-600">
                  <span className="w-4">📍</span>
                  <span>{listing.city}</span>
                </div>
                <div className="flex items-center text-sm text-gray-600">
                  <span className="w-4">🎓</span>
                  <span>{listing.university}</span>
                </div>
                <div className="flex items-center text-sm text-gray-600">
                  <span className="w-4">🏠</span>
                  <span className="capitalize">{listing.roomType} room</span>
                </div>
              </div>

              <div className="flex items-center justify-between mb-4">
                <div>
                  <span className="text-2xl font-bold text-gray-900">${listing.price}</span>
                  <span className="text-gray-600">/month</span>
                </div>
                <div className="text-sm text-gray-600">
                  Deposit: ${listing.deposit}
                </div>
              </div>

              <div className="mb-4">
                <p className="text-sm text-gray-600 mb-2">Host:</p>
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 bg-gray-300 rounded-full flex items-center justify-center text-sm">
                    {listing.host?.firstName?.[0]}
                  </div>
                  <span className="text-sm font-medium">
                    {listing.host?.firstName} {listing.host?.lastName}
                  </span>
                </div>
              </div>

              <button
                onClick={() => setSelectedListing(listing._id)}
                className="w-full bg-blue-600 text-white py-2 px-4 rounded-lg font-medium hover:bg-blue-700 transition-colors"
              >
                Request Booking
              </button>
            </div>
          </div>
        ))}
      </div>

      {listings?.length === 0 && (
        <div className="text-center py-12">
          <p className="text-gray-500 text-lg">No rooms found matching your criteria</p>
          <p className="text-gray-400">Try adjusting your filters</p>
        </div>
      )}

      {/* Booking Modal */}
      {selectedListing && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-md w-full p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Request Booking</h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Start Date
                </label>
                <input
                  type="date"
                  value={bookingData.startDate}
                  onChange={(e) => setBookingData({ ...bookingData, startDate: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  End Date
                </label>
                <input
                  type="date"
                  value={bookingData.endDate}
                  onChange={(e) => setBookingData({ ...bookingData, endDate: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Message to Host (Optional)
                </label>
                <textarea
                  value={bookingData.message}
                  onChange={(e) => setBookingData({ ...bookingData, message: e.target.value })}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Introduce yourself and explain why you're interested..."
                />
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setSelectedListing(null)}
                className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => handleBookingRequest(selectedListing)}
                className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                Send Request
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
