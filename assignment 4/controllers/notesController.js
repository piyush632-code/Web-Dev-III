const Note = require('../models/Note');
const appEvents = require('../events/appEvents');

/**
 * @desc    Create a new note
 * @route   POST /api/notes
 */
exports.createNote = async (req, res) => {
  try {
    const { title, content } = req.body;

    if (!title || !content) {
      return res.status(400).json({ message: 'Title and content are required' });
    }

    const note = await Note.create({
      title,
      content,
      owner: req.user.id,
    });

    appEvents.emit('note:created', {
      _id: note._id,
      title: note.title,
      owner: req.user.id,
    });

    // Format matching Fig 2 screenshot exactly
    return res.status(201).json(note);
  } catch (error) {
    return res.status(500).json({ message: 'Internal Server Error', error: error.message });
  }
};

/**
 * @desc    Get all notes for the authenticated user
 * @route   GET /api/notes
 */
exports.getNotes = async (req, res) => {
  try {
    const notes = await Note.find({ owner: req.user.id }).sort({ createdAt: 1 });
    return res.status(200).json(notes);
  } catch (error) {
    return res.status(500).json({ message: 'Internal Server Error', error: error.message });
  }
};

/**
 * @desc    Get single note by ID
 * @route   GET /api/notes/:id
 */
exports.getNoteById = async (req, res) => {
  try {
    const note = await Note.findById(req.params.id);
    if (!note) {
      return res.status(404).json({ message: 'Note not found' });
    }

    // Ensure user owns note or is admin
    if (note.owner.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied: You do not own this note' });
    }

    return res.status(200).json(note);
  } catch (error) {
    return res.status(500).json({ message: 'Internal Server Error', error: error.message });
  }
};

/**
 * @desc    Update a note
 * @route   PUT /api/notes/:id
 */
exports.updateNote = async (req, res) => {
  try {
    const note = await Note.findById(req.params.id);
    if (!note) {
      return res.status(404).json({ message: 'Note not found' });
    }

    if (note.owner.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied: You do not own this note' });
    }

    const { title, content } = req.body;
    if (title) note.title = title;
    if (content) note.content = content;

    const updatedNote = await note.save();

    appEvents.emit('note:updated', {
      _id: updatedNote._id,
      title: updatedNote.title,
    });

    return res.status(200).json(updatedNote);
  } catch (error) {
    return res.status(500).json({ message: 'Internal Server Error', error: error.message });
  }
};

/**
 * @desc    Delete a note
 * @route   DELETE /api/notes/:id
 */
exports.deleteNote = async (req, res) => {
  try {
    const note = await Note.findById(req.params.id);
    if (!note) {
      return res.status(404).json({ message: 'Note not found' });
    }

    if (note.owner.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied: You do not own this note' });
    }

    await note.deleteOne();

    appEvents.emit('note:deleted', {
      _id: req.params.id,
    });

    return res.status(200).json({ message: 'Note deleted successfully', id: req.params.id });
  } catch (error) {
    return res.status(500).json({ message: 'Internal Server Error', error: error.message });
  }
};
