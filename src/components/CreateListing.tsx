import { useState } from "react";
import { useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { toast } from "sonner";

export function CreateListing() {
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    address: "",
    city: "",
    university: "",
    price: "",
    deposit: "",
    roomType: "private" as "private" | "shared" | "studio",
    amenities: [] as string[],
    availableFrom: "",
    availableTo: "",
    maxOccupancy: "1",
    rules: "",
    utilities: {
      wifi: true,
      electricity: true,
      water: true,
      heating: true,
    },
  });

  const createListing = useMutation(api.listings.createListing);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const amenityOptions = [
    "WiFi", "Parking", "Laundry", "Kitchen Access", "Air Conditioning",
    "Heating", "Furnished", "Study Area", "Gym Access", "Pool",
    "Balcony", "Garden", "Pet Friendly", "Smoking Allowed"
  ];

  const handleAmenityChange = (amenity: string) => {
    setFormData(prev => ({
      ...prev,
      amenities: prev.amenities.includes(amenity)
        ? prev.amenities.filter(a => a !== amenity)
        : [...prev.amenities, amenity]
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.title || !formData.description || !formData.address || 
        !formData.city || !formData.university || !formData.price || 
        !formData.deposit || !formData.availableFrom) {
      toast.error("Please fill in all required fields");
      return;
    }

    setIsSubmitting(true);
    try {
      await createListing({
        title: formData.title,
        description: formData.description,
        address: formData.address,
        city: formData.city,
        university: formData.university,
        price: parseInt(formData.price),
        deposit: parseInt(formData.deposit),
        roomType: formData.roomType,
        amenities: formData.amenities,
        availableFrom: new Date(formData.availableFrom).getTime(),
        availableTo: formData.availableTo ? new Date(formData.availableTo).getTime() : undefined,
        maxOccupancy: parseInt(formData.maxOccupancy),
        rules: formData.rules || undefined,
        utilities: formData.utilities,
      });
      
      toast.success("Listing created successfully!");
      
      // Reset form
      setFormData({
        title: "",
        description: "",
        address: "",
        city: "",
        university: "",
        price: "",
        deposit: "",
        roomType: "private",
        amenities: [],
        availableFrom: "",
        availableTo: "",
        maxOccupancy: "1",
        rules: "",
        utilities: {
          wifi: true,
          electricity: true,
          water: true,
          heating: true,
        },
      });
    } catch (error) {
      toast.error("Failed to create listing");
      console.error(error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="bg-white rounded-lg shadow-sm border p-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">List Your Room</h2>
        <p className="text-gray-600 mb-8">
          Share your space with fellow students and earn extra income while building community.
        </p>

        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Basic Information */}
          <div className="space-y-6">
            <h3 className="text-lg font-semibold text-gray-900">Basic Information</h3>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Listing Title *
              </label>
              <input
                type="text"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="e.g., Cozy Private Room Near Campus"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Description *
              </label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                rows={4}
                className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Describe your room, the house/apartment, neighborhood, and what makes it special..."
                required
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Address *
                </label>
                <input
                  type="text"
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  City *
                </label>
                <input
                  type="text"
                  value={formData.city}
                  onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                  className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Nearest University *
              </label>
              <input
                type="text"
                value={formData.university}
                onChange={(e) => setFormData({ ...formData, university: e.target.value })}
                className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="e.g., University of California, Berkeley"
                required
              />
            </div>
          </div>

          {/* Room Details */}
          <div className="space-y-6">
            <h3 className="text-lg font-semibold text-gray-900">Room Details</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Room Type *
                </label>
                <select
                  value={formData.roomType}
                  onChange={(e) => setFormData({ ...formData, roomType: e.target.value as any })}
                  className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                >
                  <option value="private">Private Room</option>
                  <option value="shared">Shared Room</option>
                  <option value="studio">Studio</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Max Occupancy *
                </label>
                <input
                  type="number"
                  min="1"
                  max="4"
                  value={formData.maxOccupancy}
                  onChange={(e) => setFormData({ ...formData, maxOccupancy: e.target.value })}
                  className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Monthly Rent ($) *
                </label>
                <input
                  type="number"
                  min="0"
                  value={formData.price}
                  onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                  className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Security Deposit ($) *
                </label>
                <input
                  type="number"
                  min="0"
                  value={formData.deposit}
                  onChange={(e) => setFormData({ ...formData, deposit: e.target.value })}
                  className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>
            </div>
          </div>

          {/* Availability */}
          <div className="space-y-6">
            <h3 className="text-lg font-semibold text-gray-900">Availability</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Available From *
                </label>
                <input
                  type="date"
                  value={formData.availableFrom}
                  onChange={(e) => setFormData({ ...formData, availableFrom: e.target.value })}
                  className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Available Until (Optional)
                </label>
                <input
                  type="date"
                  value={formData.availableTo}
                  onChange={(e) => setFormData({ ...formData, availableTo: e.target.value })}
                  className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>
          </div>

          {/* Amenities */}
          <div className="space-y-6">
            <h3 className="text-lg font-semibold text-gray-900">Amenities</h3>
            
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {amenityOptions.map((amenity) => (
                <label key={amenity} className="flex items-center space-x-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.amenities.includes(amenity)}
                    onChange={() => handleAmenityChange(amenity)}
                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  />
                  <span className="text-sm text-gray-700">{amenity}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Utilities */}
          <div className="space-y-6">
            <h3 className="text-lg font-semibold text-gray-900">Utilities Included</h3>
            
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              {Object.entries(formData.utilities).map(([utility, included]) => (
                <label key={utility} className="flex items-center space-x-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={included}
                    onChange={(e) => setFormData({
                      ...formData,
                      utilities: { ...formData.utilities, [utility]: e.target.checked }
                    })}
                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  />
                  <span className="text-sm text-gray-700 capitalize">{utility}</span>
                </label>
              ))}
            </div>
          </div>

          {/* House Rules */}
          <div className="space-y-6">
            <h3 className="text-lg font-semibold text-gray-900">House Rules (Optional)</h3>
            
            <textarea
              value={formData.rules}
              onChange={(e) => setFormData({ ...formData, rules: e.target.value })}
              rows={4}
              className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Any specific rules or preferences for your space (e.g., no smoking, quiet hours, etc.)"
            />
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg font-medium hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSubmitting ? "Creating Listing..." : "Create Listing"}
          </button>
        </form>
      </div>
    </div>
  );
}
