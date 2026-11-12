const mongoose = require('mongoose');

const roomSchema = new mongoose.Schema(
  {
    roomNumber: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    roomType: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'RoomType',
      required: true,
      index: true,
    },
    floor: { type: Number, required: true, min: 0 },
    status: {
      type: String,
      enum: ['available', 'occupied', 'maintenance'],
      default: 'available',
      index: true,
    },
    priceOverride: { type: Number, min: 0, default: null },
    description: { type: String, trim: true },
    images: { type: [String], default: [] },
  },
  { timestamps: true }
);

roomSchema.virtual('effectivePrice').get(function () {
  return this.priceOverride ?? this.roomType?.basePrice;
});

module.exports = mongoose.model('Room', roomSchema);