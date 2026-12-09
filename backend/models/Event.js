const mongoose = require('mongoose');

const eventSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    category: { type: String, required: true, enum: ['concert', 'seminar', 'university'] },
    date: { type: Date, required: true },
    time: { type: String, default: '' },   // e.g. "14:30" (24-hour format)
    venue: { type: String, required: true },
    price: { type: Number, default: 0, min: 0 },
    seatsLeft: { type: Number, required: true, min: 0 },
    description: { type: String, default: '' },
    image: { type: String, default: '' }   // e.g. "/uploads/1712345-123.jpg"
  },
  { timestamps: true }
);

module.exports = mongoose.model('Event', eventSchema);