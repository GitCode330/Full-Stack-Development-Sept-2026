const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    room: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Room',
      required: true,
      index: true,
    },
    checkInDate: { type: Date, required: true },
    checkOutDate: { type: Date, required: true },
    guests: { type: Number, required: true, min: 1 },
    totalPrice: { type: Number, required: true, min: 0 },
    status: {
      type: String,
      enum: ['confirmed', 'checked_in', 'checked_out', 'cancelled'],
      default: 'confirmed',
      index: true,
    },
    notes: { type: String, trim: true },
  },
  { timestamps: true }
);

bookingSchema.path('checkOutDate').validate(function (value) {
  return value > this.checkInDate;
}, 'checkOutDate must be after checkInDate');

bookingSchema.index({ room: 1, status: 1, checkInDate: 1, checkOutDate: 1 });

bookingSchema.virtual('nights').get(function () {
  const ms = this.checkOutDate - this.checkInDate;
  return Math.round(ms / (1000 * 60 * 60 * 24));
});

module.exports = mongoose.model('Booking', bookingSchema);