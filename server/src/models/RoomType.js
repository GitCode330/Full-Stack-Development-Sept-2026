const mongoose = require('mongoose');

const roomTypeSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      unique: true,
      enum: ['Single', 'Double', 'Twin', 'Suite', 'Family'],
    },
    basePrice: {
      type: Number,
      required: true,
      min: [1, 'Price must be positive'],
    },
    capacity: {
      type: Number,
      required: true,
      min: 1,
      max: 10,
    },
    amenities: {
      type: [String],
      default: [],
    },
    description: { type: String, trim: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('RoomType', roomTypeSchema);