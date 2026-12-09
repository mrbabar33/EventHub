const router = require('express').Router();
const { protect } = require('../../middleware/authMiddleware');
const adminOnly = require('../../middleware/adminMiddleware');
const upload = require('../../middleware/upload');
const {
  listEvents, createEvent, updateEvent, deleteEvent
} = require('../../controllers/admin/adminEventController');

// Every route here needs login AND admin role
router.use(protect, adminOnly);

router.get('/', listEvents);
router.post('/', upload.single('image'), createEvent);
router.put('/:id', upload.single('image'), updateEvent);
router.delete('/:id', deleteEvent);

module.exports = router;