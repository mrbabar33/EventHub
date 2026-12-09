const mongoose = require('mongoose');
const Event = require('../models/Event');
const Booking = require('../models/Booking');
const generateBookingId = require('../utils/generateBookingId');
const generateQR = require('../utils/generateQR');
const sendEmail = require('../utils/sendEmail');

// POST /api/bookings   body: { eventId, tickets, attendee: { name, className, department } }
exports.createBooking = async (req, res, next) => {
  try {
    const { eventId, tickets, attendee } = req.body;
    const qty = Number(tickets);

    if (!mongoose.isValidObjectId(eventId)) {
      return res.status(400).json({ message: 'Invalid event ID' });
    }
    if (!Number.isInteger(qty) || qty < 1 || qty > 10) {
      return res.status(400).json({ message: 'Tickets must be between 1 and 10' });
    }

    // Validate attendee details
    const attName = attendee && typeof attendee.name === 'string' ? attendee.name.trim() : '';
    const attClass = attendee && typeof attendee.className === 'string' ? attendee.className.trim() : '';
    const attDept = attendee && typeof attendee.department === 'string' ? attendee.department.trim() : '';

    if (!attName || !attClass || !attDept) {
      return res.status(400).json({ message: 'Name, class and department are required' });
    }

    // Check seats and reduce them in a single step (safe even if two people book at once)
    const event = await Event.findOneAndUpdate(
      { _id: eventId, seatsLeft: { $gte: qty } },
      { $inc: { seatsLeft: -qty } },
      { new: true }
    );

    if (!event) {
      const exists = await Event.exists({ _id: eventId });
      return res.status(exists ? 400 : 404).json({
        message: exists ? 'Not enough seats available' : 'Event not found'
      });
    }

    try {
      const bookingId = await generateBookingId();
      const qrCode = await generateQR(
        JSON.stringify({ bookingId, event: event.title, tickets: qty, name: attName })
      );

      const booking = await Booking.create({
        bookingId,
        user: req.user._id,
        event: event._id,
        tickets: qty,
        totalPaid: event.price * qty,
        qrCode,
        attendee: {
          name: attName,
          className: attClass,
          department: attDept
        }
      });

      await booking.populate('event');

      // If the email fails, the booking is not cancelled
      sendEmail({
        to: req.user.email,
        subject: `Booking Confirmed - ${event.title}`,
        html: `
          <h2>Booking Confirmed!</h2>
          <p>Booking ID: <b>${bookingId}</b></p>
          <p>Event: ${event.title}</p>
          <p>Date: ${event.date.toDateString()}</p>
          <p>Name: ${attName}</p>
          <p>Class: ${attClass}</p>
          <p>Department: ${attDept}</p>
          <p>Tickets: ${qty}</p>
          <p>Total Paid: Rs. ${booking.totalPaid}</p>
          <img src="${qrCode}" alt="QR Code" width="200">`
      }).catch(e => console.error('Email error:', e.message));

      res.status(201).json(booking);
    } catch (err) {
      // If the booking was not created, give the seats back
      await Event.findByIdAndUpdate(event._id, { $inc: { seatsLeft: qty } });
      throw err;
    }
  } catch (err) { next(err); }
};

// GET /api/bookings/my
exports.myBookings = async (req, res, next) => {
  try {
    const bookings = await Booking.find({ user: req.user._id })
      .populate('event')
      .sort({ createdAt: -1 });
    res.json(bookings);
  } catch (err) { next(err); }
};

// GET /api/bookings/:id   (_id or bookingId both work)
exports.getBooking = async (req, res, next) => {
  try {
    const { id } = req.params;
    const query = mongoose.isValidObjectId(id)
      ? { _id: id, user: req.user._id }
      : { bookingId: id, user: req.user._id };

    const booking = await Booking.findOne(query).populate('event');
    if (!booking) return res.status(404).json({ message: 'Booking not found' });

    res.json(booking);
  } catch (err) { next(err); }
};