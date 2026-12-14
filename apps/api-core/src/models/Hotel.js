import mongoose from 'mongoose';

const hotelSchema = new mongoose.Schema(
  {
    name: { type: String, trim: true },
    city: { type: String, trim: true, index: true },
    address: { type: String, trim: true },
    starRating: { type: Number, index: true },
    reviewRating: { type: Number, index: true },
    pricePerNightInr: { type: Number, index: true },
    amenities: [{ type: String }]
  },
  { strict: false, collection: 'hotels' }
);

const Hotel = mongoose.models.Hotel || mongoose.model('Hotel', hotelSchema);
export default Hotel;