import mongoose from 'mongoose';

const flightSchema = new mongoose.Schema(
  {
    airline: { type: String, trim: true },
    flightNumber: { type: String, trim: true },
    sourceCity: { type: String, trim: true, index: true },
    destinationCity: { type: String, trim: true, index: true },
    departureTime: { type: String, trim: true },
    arrivalTime: { type: String, trim: true },
    durationHours: { type: Number },
    stops: { type: Number, default: 0 },
    travelClass: { type: String, trim: true, index: true },
    basePriceInr: { type: Number, index: true }
  },
  { strict: false, collection: 'flights' }
);

const Flight = mongoose.models.Flight || mongoose.model('Flight', flightSchema);
export default Flight;