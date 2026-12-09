const fs = require('fs');
const path = require('path');
const Event = require('../../models/Event');

// Delete an image file from the uploads folder (ignore errors)
function removeImage(imagePath) {
  if (!imagePath) return;
  const file = path.join(__dirname, '..', '..', imagePath);
  fs.unlink(file, () => {});
}

// GET /api/admin/events
exports.listEvents = async (req, res, next) => {
  try {
    const events = await Event.find().sort({ date: -1 });
    res.json(events);
  } catch (err) { next(err); }
};

// POST /api/admin/events   (multipart/form-data, picture field name: "image")
exports.createEvent = async (req, res, next) => {
  try {
    const { title, category, date, time, venue, price, seatsLeft, description } = req.body;

    const event = await Event.create({
      title,
      category,
      date,
      time: time || '',
      venue,
      price: Number(price) || 0,
      seatsLeft: Number(seatsLeft),
      description: description || '',
      image: req.file ? '/uploads/' + req.file.filename : ''
    });

    res.status(201).json(event);
  } catch (err) {
    if (req.file) removeImage('/uploads/' + req.file.filename);
    next(err);
  }
};

// PUT /api/admin/events/:id   (multipart/form-data, image is optional)
exports.updateEvent = async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) {
      if (req.file) removeImage('/uploads/' + req.file.filename);
      return res.status(404).json({ message: 'Event not found' });
    }

    const fields = ['title', 'category', 'date', 'time', 'venue', 'description'];
    fields.forEach(f => { if (req.body[f] !== undefined) event[f] = req.body[f]; });
    if (req.body.price !== undefined) event.price = Number(req.body.price) || 0;
    if (req.body.seatsLeft !== undefined) event.seatsLeft = Number(req.body.seatsLeft);

    // New picture uploaded: delete the old one and save the new path
    if (req.file) {
      removeImage(event.image);
      event.image = '/uploads/' + req.file.filename;
    }

    await event.save();
    res.json(event);
  } catch (err) {
    if (req.file) removeImage('/uploads/' + req.file.filename);
    next(err);
  }
};

// DELETE /api/admin/events/:id
exports.deleteEvent = async (req, res, next) => {
  try {
    const event = await Event.findByIdAndDelete(req.params.id);
    if (!event) return res.status(404).json({ message: 'Event not found' });
    removeImage(event.image);
    res.json({ message: 'Event deleted' });
  } catch (err) { next(err); }
};