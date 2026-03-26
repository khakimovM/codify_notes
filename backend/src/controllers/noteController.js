import Note from "../models/Note.js";
import User from "../models/User.js";

export const createNote = async (req, res) => {
  try {
    const note = await Note.create({ owner: req.user.id });
    res.status(201).json(note);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

export const getNotes = async (req, res) => {
  try {
    const notes = await Note.find({
      $or: [{ owner: req.user.id }, { collaborators: req.user.id }],
    })
      .populate("owner", "name email")
      .sort({ updatedAt: -1 });
    res.json(notes);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const getNoteById = async (req, res) => {
  try {
    const note = await Note.findById(req.params.id)
      .populate("owner", "name email")
      .populate("collaborators", "name email");

    if (!note) return res.status(404).json({ message: "Note not found" });
    res.json(note);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const addCollaborator = async (req, res) => {
  try {
    const { email } = req.body;
    const userToAdd = await User.findOne({ email });
    if (!userToAdd) return res.status(404).json({ message: "User not found" });

    const note = await Note.findById(req.params.id);
    if (!note.collaborators.includes(userToAdd._id)) {
      note.collaborators.push(userToAdd._id);
      await note.save();
    }
    res.json({ message: "Collaborator added successfully" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const removeCollaborator = async (req, res) => {
  try {
    const { id, userId } = req.params;

    const note = await Note.findById(id);
    if (!note) return res.status(404).json({ message: "Note topilmadi" });

    if (note.owner.toString() !== req.user.id) {
      return res.status(403).json({ message: "Sizda ruxsat yo'q" });
    }

    note.collaborators = note.collaborators.filter(
      (c) => c.toString() !== userId,
    );

    await note.save();
    res.json({ message: "Foydalanuvchi muvaffaqiyatli o'chirildi" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
