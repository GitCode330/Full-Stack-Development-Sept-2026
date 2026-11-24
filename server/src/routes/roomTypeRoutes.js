const express = require('express');
const { listRoomTypes, createRoomType } = require('../controllers/roomTypeController');
const { requireAuth, requireRole } = require('../middleware/auth');

const router = express.Router();

router.get('/', listRoomTypes);
router.post('/', requireAuth, requireRole('admin'), createRoomType);

module.exports = router;