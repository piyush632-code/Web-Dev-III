const express = require('express');
const router = express.Router();
const notesController = require('../controllers/notesController');
const { verifyToken } = require('../middleware/authMiddleware');

// All Notes endpoints require a valid JWT token
router.use(verifyToken);

router.route('/')
  .get(notesController.getNotes)
  .post(notesController.createNote);

router.route('/:id')
  .get(notesController.getNoteById)
  .put(notesController.updateNote)
  .delete(notesController.deleteNote);

module.exports = router;
