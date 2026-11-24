const express = require('express');
const {
  listRooms, getRoom, createRoom, updateRoom, deleteRoom,
} = require('../controllers/roomController');
const { requireAuth, requireRole } = require('../middleware/auth');

const router = express.Router();

router.get('/', listRooms);
router.get('/:id', getRoom);
router.post('/', requireAuth, requireRole('admin'), createRoom);
router.put('/:id', requireAuth, requireRole('admin'), updateRoom);
router.delete('/:id', requireAuth, requireRole('admin'), deleteRoom);

module.exports = router;